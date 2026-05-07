import { query } from "../db/pool.js";
import { NormalizedMessage, VpageConversation } from "../types.js";

export async function upsertConversation(conversation: VpageConversation) {
  const rows = await query(
    `
    INSERT INTO conversations (vpage_conversation_id, page_id, recipient_id, channel_type, updated_at)
    VALUES ($1, $2, $3, $4, NOW())
    ON CONFLICT (vpage_conversation_id)
    DO UPDATE SET page_id = EXCLUDED.page_id, recipient_id = EXCLUDED.recipient_id, updated_at = NOW()
    RETURNING *
    `,
    [
      conversation.id,
      conversation.pageId ? String(conversation.pageId) : null,
      conversation.recipientId ? String(conversation.recipientId) : null,
      conversation.type ? String(conversation.type) : null
    ]
  );
  return rows[0];
}

export async function getConversation(vpageConversationId: string) {
  const rows = await query("SELECT * FROM conversations WHERE vpage_conversation_id = $1", [vpageConversationId]);
  return rows[0];
}

export async function setLastSeenMessage(input: {
  conversationId: string;
  messageId: string;
  difyConversationId?: string;
}) {
  await query(
    `
    UPDATE conversations
    SET last_seen_message_id = $2,
        dify_conversation_id = COALESCE($3, dify_conversation_id),
        updated_at = NOW()
    WHERE vpage_conversation_id = $1
    `,
    [input.conversationId, input.messageId, input.difyConversationId ?? null]
  );
}

export async function saveInboundMessage(msg: NormalizedMessage) {
  await query(
    `
    INSERT INTO messages (
      vpage_message_id, vpage_conversation_id, direction, sender_type, content, raw_payload, created_at_unix
    )
    VALUES ($1, $2, 'inbound', $3, $4, $5::jsonb, $6)
    ON CONFLICT (vpage_message_id) DO NOTHING
    `,
    [
      msg.vpageMessageId,
      msg.conversationId,
      msg.direction,
      msg.text,
      JSON.stringify(msg.raw),
      msg.createdAtUnix ?? null
    ]
  );
}

export async function saveOutboundMessage(input: {
  vpageConversationId: string;
  content: string;
  rawPayload?: unknown;
}) {
  await query(
    `
    INSERT INTO messages (vpage_conversation_id, direction, sender_type, content, raw_payload)
    VALUES ($1, 'outbound', 'ai', $2, $3::jsonb)
    `,
    [input.vpageConversationId, input.content, JSON.stringify(input.rawPayload ?? {})]
  );
}
