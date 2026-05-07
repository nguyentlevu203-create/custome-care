import { config } from "../config.js";
import { VpageConversation, VpageMessage } from "../types.js";
import { fetchJsonWithTimeout } from "./http.js";

type VpageListResponse<T> = {
  code?: number;
  data?: T[];
  paginator?: { next?: unknown[] };
  [key: string]: unknown;
};

async function vpageRequest<T>(path: string, body: object): Promise<T> {
  const url = new URL(`${config.VPAGE_API_BASE}${path}`);
  url.searchParams.set("appId", config.VPAGE_APP_ID);
  url.searchParams.set("businessId", config.VPAGE_BUSINESS_ID);

  return fetchJsonWithTimeout<T>(
    url.toString(),
    {
      method: "POST",
      headers: {
        Authorization: config.VPAGE_ACCESS_TOKEN,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    },
    25000
  );
}

export async function listConversations(options?: {
  size?: number;
  hasReply?: boolean;
  status?: number;
  next?: unknown[];
}) {
  const body = {
    filters: {
      ...(typeof options?.hasReply === "boolean" ? { hasReply: options.hasReply } : {}),
      ...(typeof options?.status === "number" ? { status: options.status } : {})
    },
    paginator: {
      size: options?.size ?? config.POLL_PAGE_SIZE,
      ...(options?.next ? { next: options.next } : {}),
      sort: { updatedAt: "desc" }
    }
  };

  return vpageRequest<VpageListResponse<VpageConversation>>("/conversation/list", body);
}

export async function listMessages(conversationId: string, options?: { size?: number; next?: unknown[] }) {
  const body = {
    filters: { conversationId },
    paginator: {
      size: options?.size ?? 30,
      ...(options?.next ? { next: options.next } : {}),
      sort: { createdAt: "desc" }
    }
  };

  return vpageRequest<VpageListResponse<VpageMessage>>("/conversation/messages", body);
}

export async function replyConversation(input: {
  pageId: string;
  conversationId: string;
  recipientId: string;
  message: string;
  attachments?: unknown[];
}) {
  return vpageRequest("/conversation/reply", {
    pageId: input.pageId,
    conversationId: input.conversationId,
    message: input.message,
    recipientId: input.recipientId,
    attachments: input.attachments ?? []
  });
}
