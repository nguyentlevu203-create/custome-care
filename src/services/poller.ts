import { config } from "../config.js";
import { listConversations, listMessages } from "../clients/vpageClient.js";
import { logger } from "../logger.js";
import { normalizeLatestCustomerMessage } from "./messageNormalizer.js";
import { upsertConversation, saveInboundMessage } from "../repositories/conversationRepo.js";
import { processCustomerMessage } from "./botService.js";

let running = false;

export async function pollOnce() {
  if (running) {
    logger.warn("poll already running, skip");
    return { skipped: true };
  }

  running = true;
  let processed = 0;

  try {
    const conversations = await listConversations({ size: config.POLL_PAGE_SIZE });

    for (const conv of conversations.data ?? []) {
      if (!conv.id) continue;

      await upsertConversation(conv);

      const messages = await listMessages(conv.id, { size: 20 });
      const latest = normalizeLatestCustomerMessage(conv, messages.data ?? []);

      if (!latest) continue;
      await saveInboundMessage(latest);

      const result = await processCustomerMessage(latest);
      logger.info({ conversationId: conv.id, result }, "processed conversation");
      processed += 1;
    }

    return { processed };
  } finally {
    running = false;
  }
}

export function startPoller() {
  if (!config.POLLER_ENABLED) {
    logger.info("poller disabled");
    return;
  }

  const intervalMs = config.POLL_INTERVAL_SECONDS * 1000;
  logger.info({ intervalMs }, "starting Vpage poller");

  setInterval(() => {
    pollOnce().catch((error) => logger.error({ error }, "poll failed"));
  }, intervalMs);

  pollOnce().catch((error) => logger.error({ error }, "initial poll failed"));
}
