import { config } from "../config.js";
import { listConversations, listMessages } from "../clients/vpageClient.js";
import { logger } from "../logger.js";
import { normalizeAllMessages } from "../services/messageNormalizer.js";
import { saveConversationArchive, saveMessageArchive } from "./archiveRepo.js";
import { maskPii } from "./piiMasker.js";
import { pool } from "../db/pool.js";

async function main() {
  let imported = 0;
  let next: unknown[] | undefined = undefined;

  while (imported < config.BACKFILL_MAX_CONVERSATIONS) {
    const page = await listConversations({
      size: Math.min(config.POLL_PAGE_SIZE, config.BACKFILL_MAX_CONVERSATIONS - imported),
      next
    });

    const conversations = page.data ?? [];
    if (conversations.length === 0) break;

    for (const conv of conversations) {
      await saveConversationArchive(conv);

      const messages = await listMessages(conv.id, { size: config.BACKFILL_MESSAGE_PAGE_SIZE });
      for (const msg of normalizeAllMessages(conv, messages.data ?? [])) {
        await saveMessageArchive(msg, maskPii(msg.text));
      }

      imported += 1;
      logger.info({ conversationId: conv.id, imported }, "archived conversation");
      if (imported >= config.BACKFILL_MAX_CONVERSATIONS) break;
    }

    next = page.paginator?.next;
    if (!next) break;
  }

  logger.info({ imported }, "backfill completed");
  await pool.end();
}

main().catch(async (error) => {
  logger.error({ error }, "backfill failed");
  await pool.end();
  process.exit(1);
});
