import { config } from "../config.js";
import { DifyResponse } from "../types.js";
import { fetchJsonWithTimeout } from "./http.js";

export async function sendDifyChatMessage(input: {
  query: string;
  user: string;
  conversationId?: string;
  inputs?: Record<string, unknown>;
}): Promise<DifyResponse> {
  return fetchJsonWithTimeout<DifyResponse>(
    `${config.DIFY_API_BASE}/chat-messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.DIFY_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        query: input.query,
        user: input.user,
        inputs: input.inputs ?? {},
        response_mode: config.DIFY_RESPONSE_MODE,
        ...(input.conversationId ? { conversation_id: input.conversationId } : {})
      })
    },
    45000
  );
}
