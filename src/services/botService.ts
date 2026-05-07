import { config, safeAutoReplyTypes } from "../config.js";
import { logger } from "../logger.js";
import { sendDifyChatMessage } from "../clients/difyClient.js";
import { replyConversation } from "../clients/vpageClient.js";
import { combineGuardrails, classifyCustomerIntent } from "../guardrails/rules.js";
import { NormalizedMessage } from "../types.js";
import { getConversation, saveOutboundMessage, setLastSeenMessage } from "../repositories/conversationRepo.js";
import { createTicket, saveAiRun, saveGuardrailEvent } from "../repositories/auditRepo.js";

function buildDifyInputs(msg: NormalizedMessage) {
  return {
    brand: "Le Petit Marseillais",
    company: "Hoang Ha Distribution",
    channel: "Vpage",
    conversation_id: msg.conversationId,
    guardrail_version: "hh-lpm-v0.2"
  };
}

export async function processCustomerMessage(msg: NormalizedMessage) {
  const existing = await getConversation(msg.conversationId);

  if (existing?.last_seen_message_id === msg.vpageMessageId) {
    logger.info({ conversationId: msg.conversationId }, "message already processed");
    return { skipped: true };
  }

  const customerIntent = classifyCustomerIntent(msg.text);

  if (customerIntent.shouldHandoff) {
    const ticketCode = await createTicket({
      vpageConversationId: msg.conversationId,
      vpageMessageId: msg.vpageMessageId,
      issueType: customerIntent.intent,
      severity: customerIntent.riskLevel,
      description: msg.text,
      assignedTeam: "CSKH Lead",
      rawContext: msg.raw
    });

    await saveGuardrailEvent({
      vpageConversationId: msg.conversationId,
      vpageMessageId: msg.vpageMessageId,
      eventType: "handoff_before_ai",
      reasons: customerIntent.reasons,
      content: msg.text
    });

    if (!config.DRY_RUN && config.AUTO_REPLY_ENABLED && msg.pageId && msg.recipientId) {
      await replyConversation({
        pageId: msg.pageId,
        recipientId: msg.recipientId,
        conversationId: msg.conversationId,
        message: config.HUMAN_HANDOFF_MESSAGE
      });
      await saveOutboundMessage({ vpageConversationId: msg.conversationId, content: config.HUMAN_HANDOFF_MESSAGE });
    }

    await setLastSeenMessage({ conversationId: msg.conversationId, messageId: msg.vpageMessageId });
    return { handoff: true, ticketCode };
  }

  const dify = await sendDifyChatMessage({
    query: msg.text,
    user: `vpage:${msg.conversationId}`,
    conversationId: existing?.dify_conversation_id ?? undefined,
    inputs: buildDifyInputs(msg)
  });

  const answer = (dify.answer ?? "").trim();
  const guardrail = combineGuardrails({
    customerText: msg.text,
    answer,
    maxChars: config.MAX_REPLY_CHARS
  });

  let replied = false;

  if (!guardrail.pass) {
    await saveGuardrailEvent({
      vpageConversationId: msg.conversationId,
      vpageMessageId: msg.vpageMessageId,
      eventType: "blocked_after_ai",
      reasons: guardrail.reasons,
      content: answer
    });

    await createTicket({
      vpageConversationId: msg.conversationId,
      vpageMessageId: msg.vpageMessageId,
      issueType: guardrail.intent,
      severity: guardrail.riskLevel,
      description: `Guardrail blocked AI answer. Customer: ${msg.text}\nAI: ${answer}`,
      assignedTeam: "CSKH Lead",
      rawContext: { dify, guardrail }
    });
  } else if (
    !config.DRY_RUN &&
    config.AUTO_REPLY_ENABLED &&
    safeAutoReplyTypes.has(guardrail.intent) &&
    msg.pageId &&
    msg.recipientId
  ) {
    const vpageReply = await replyConversation({
      pageId: msg.pageId,
      recipientId: msg.recipientId,
      conversationId: msg.conversationId,
      message: answer
    });

    await saveOutboundMessage({
      vpageConversationId: msg.conversationId,
      content: answer,
      rawPayload: vpageReply
    });

    replied = true;
  }

  await saveAiRun({
    vpageConversationId: msg.conversationId,
    vpageMessageId: msg.vpageMessageId,
    difyConversationId: dify.conversation_id,
    queryText: msg.text,
    answer,
    guardrail,
    dryRun: config.DRY_RUN,
    replied,
    rawResponse: dify
  });

  await setLastSeenMessage({
    conversationId: msg.conversationId,
    messageId: msg.vpageMessageId,
    difyConversationId: dify.conversation_id
  });

  return { replied, blocked: !guardrail.pass, intent: guardrail.intent };
}
