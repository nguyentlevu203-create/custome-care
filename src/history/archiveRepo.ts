import { query } from "../db/pool.js";
import { NormalizedMessage, VpageConversation } from "../types.js";

export async function saveConversationArchive(conv: VpageConversation) {
  await query(
    `
    INSERT INTO conversation_archive (
      vpage_conversation_id, page_id, recipient_id, channel_type, started_at, updated_at, raw_payload
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
    ON CONFLICT (vpage_conversation_id)
    DO UPDATE SET updated_at = EXCLUDED.updated_at, raw_payload = EXCLUDED.raw_payload
    `,
    [
      conv.id,
      conv.pageId ? String(conv.pageId) : null,
      conv.recipientId ? String(conv.recipientId) : null,
      conv.type ? String(conv.type) : null,
      conv.createdAt ?? null,
      conv.updatedAt ?? null,
      JSON.stringify(conv)
    ]
  );
}

export async function saveMessageArchive(msg: NormalizedMessage, masked: string) {
  await query(
    `
    INSERT INTO message_archive (
      vpage_message_id, vpage_conversation_id, direction, sender_role, content,
      content_masked, created_at_unix, raw_payload
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
    ON CONFLICT (vpage_message_id) DO UPDATE
    SET content = EXCLUDED.content, content_masked = EXCLUDED.content_masked
    `,
    [
      msg.vpageMessageId,
      msg.conversationId,
      msg.direction,
      msg.direction,
      msg.text,
      masked,
      msg.createdAtUnix ?? null,
      JSON.stringify(msg.raw)
    ]
  );
}

export async function createQaCandidate(input: {
  conversationId: string;
  customerQuestion: string;
  humanAnswerOriginal: string;
  humanAnswerMasked: string;
  intent: string;
  riskLevel: string;
  claimRisk: boolean;
  priceRisk: boolean;
}) {
  await query(
    `
    INSERT INTO qa_candidates (
      vpage_conversation_id, customer_question, human_answer_original, human_answer_masked,
      intent, risk_level, quality_score, claim_risk, price_risk, pii_removed
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)
    `,
    [
      input.conversationId,
      input.customerQuestion,
      input.humanAnswerOriginal,
      input.humanAnswerMasked,
      input.intent,
      input.riskLevel,
      input.claimRisk || input.priceRisk ? 0.4 : 0.8,
      input.claimRisk,
      input.priceRisk
    ]
  );
}
