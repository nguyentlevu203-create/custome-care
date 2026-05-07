import { NormalizedMessage, VpageConversation, VpageMessage } from "../types.js";

function pickText(message: VpageMessage): string {
  const candidates = [
    message.message,
    message.content,
    message.text,
    message.body
  ].filter(Boolean) as string[];

  return candidates[0] ?? "";
}

function inferDirection(message: VpageMessage): "customer" | "agent" | "unknown" {
  if (message.fromAdmin === true || message.isAdmin === true || message.sender_type === "admin") return "agent";
  if (message.fromAdmin === false || message.sender_type === "customer") return "customer";

  const raw = JSON.stringify(message).toLowerCase();
  if (raw.includes('"fromadmin":true') || raw.includes('"isadmin":true') || raw.includes('"sender_type":"admin"')) return "agent";
  if (raw.includes('"fromadmin":false') || raw.includes('"sender_type":"customer"') || raw.includes('"customer"')) return "customer";

  return "unknown";
}

export function normalizeLatestCustomerMessage(
  conversation: VpageConversation,
  messages: VpageMessage[]
): NormalizedMessage | null {
  const sorted = [...messages].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

  for (const msg of sorted) {
    const text = pickText(msg).trim();
    if (!text) continue;

    const direction = inferDirection(msg);
    if (direction === "agent") continue;

    const id = String(msg.id ?? `${conversation.id}:${msg.createdAt ?? Date.now()}:${text.slice(0, 20)}`);

    return {
      vpageMessageId: id,
      conversationId: conversation.id,
      pageId: String(conversation.pageId ?? msg.pageId ?? ""),
      recipientId: String(conversation.recipientId ?? msg.recipientId ?? ""),
      text,
      direction: direction === "unknown" ? "customer" : direction,
      createdAtUnix: msg.createdAt,
      raw: msg
    };
  }

  return null;
}

export function normalizeAllMessages(conversation: VpageConversation, messages: VpageMessage[]): NormalizedMessage[] {
  return messages
    .map((msg) => {
      const text = pickText(msg).trim();
      if (!text) return null;
      const direction = inferDirection(msg);
      const id = String(msg.id ?? `${conversation.id}:${msg.createdAt ?? Date.now()}:${text.slice(0, 20)}`);
      return {
        vpageMessageId: id,
        conversationId: conversation.id,
        pageId: String(conversation.pageId ?? msg.pageId ?? ""),
        recipientId: String(conversation.recipientId ?? msg.recipientId ?? ""),
        text,
        direction,
        createdAtUnix: msg.createdAt,
        raw: msg
      } as NormalizedMessage;
    })
    .filter(Boolean) as NormalizedMessage[];
}
