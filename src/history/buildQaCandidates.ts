import { query } from "../db/pool.js";
import { logger } from "../logger.js";
import { classifyCustomerIntent, bannedOutputPhrases } from "../guardrails/rules.js";
import { createQaCandidate } from "./archiveRepo.js";
import { maskPii } from "./piiMasker.js";
import { pool } from "../db/pool.js";

type Row = {
  vpage_conversation_id: string;
  direction: string;
  content: string;
  content_masked: string;
  created_at_unix: number | null;
};

function hasClaimRisk(text: string) {
  const lower = text.toLowerCase();
  return bannedOutputPhrases.some((p) => lower.includes(p.toLowerCase()));
}

function hasPriceRisk(text: string) {
  return /(giá|khuyến mãi|voucher|sale|giảm|mua \d|tặng)/i.test(text);
}

async function main() {
  const rows = await query<Row>(`
    SELECT vpage_conversation_id, direction, content, content_masked, created_at_unix
    FROM message_archive
    WHERE content IS NOT NULL AND content <> ''
    ORDER BY vpage_conversation_id, COALESCE(created_at_unix, 0) ASC
    LIMIT 50000
  `);

  const byConv = new Map<string, Row[]>();
  for (const row of rows) {
    const arr = byConv.get(row.vpage_conversation_id) ?? [];
    arr.push(row);
    byConv.set(row.vpage_conversation_id, arr);
  }

  let created = 0;

  for (const [conversationId, messages] of byConv) {
    for (let i = 0; i < messages.length - 1; i++) {
      const current = messages[i];
      const next = messages[i + 1];

      if (current.direction !== "customer") continue;
      if (next.direction === "customer") continue;

      const question = current.content_masked || maskPii(current.content);
      const answer = next.content_masked || maskPii(next.content);
      if (question.length < 4 || answer.length < 8) continue;

      const intent = classifyCustomerIntent(question);

      await createQaCandidate({
        conversationId,
        customerQuestion: question,
        humanAnswerOriginal: next.content,
        humanAnswerMasked: answer,
        intent: intent.intent,
        riskLevel: intent.riskLevel,
        claimRisk: hasClaimRisk(answer),
        priceRisk: hasPriceRisk(answer)
      });

      created += 1;
    }
  }

  logger.info({ created }, "QA candidates created");
  await pool.end();
}

main().catch(async (error) => {
  logger.error({ error }, "QA mining failed");
  await pool.end();
  process.exit(1);
});
