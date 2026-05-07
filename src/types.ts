export type VpageConversation = {
  id: string;
  pageId?: string;
  recipientId?: string;
  type?: number | string;
  status?: number;
  hasReply?: boolean;
  updatedAt?: number;
  createdAt?: number;
  [key: string]: unknown;
};

export type VpageMessage = {
  id?: string;
  conversationId?: string;
  pageId?: string;
  recipientId?: string;
  message?: string;
  content?: string;
  text?: string;
  body?: string;
  fromAdmin?: boolean;
  isAdmin?: boolean;
  sender_type?: string;
  createdAt?: number;
  type?: string | number;
  [key: string]: unknown;
};

export type NormalizedMessage = {
  vpageMessageId: string;
  conversationId: string;
  pageId?: string;
  recipientId?: string;
  text: string;
  direction: "customer" | "agent" | "unknown";
  createdAtUnix?: number;
  raw: VpageMessage;
};

export type DifyResponse = {
  event?: string;
  task_id?: string;
  id?: string;
  message_id?: string;
  conversation_id?: string;
  mode?: string;
  answer?: string;
  metadata?: unknown;
  created_at?: number;
};

export type GuardrailResult = {
  pass: boolean;
  riskLevel: "low" | "medium" | "high" | "critical";
  intent: string;
  reasons: string[];
  shouldHandoff: boolean;
};
