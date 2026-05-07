import fs from "node:fs/promises";
import path from "node:path";
import { query } from "../db/pool.js";
import { pool } from "../db/pool.js";

type Row = {
  intent: string;
  customer_question_pattern: string;
  approved_answer: string;
  risk_level: string;
};

async function main() {
  const rows = await query<Row>(`
    SELECT intent, customer_question_pattern, approved_answer, risk_level
    FROM approved_answer_library
    WHERE approval_status = 'approved'
    ORDER BY intent, id
  `);

  const grouped = new Map<string, Row[]>();
  for (const row of rows) {
    const arr = grouped.get(row.intent) ?? [];
    arr.push(row);
    grouped.set(row.intent, arr);
  }

  let md = "# LPM Approved CSKH Answer Library\n\n";
  for (const [intent, items] of grouped) {
    md += `## ${intent}\n\n`;
    for (const item of items) {
      md += `### Câu hỏi mẫu\n${item.customer_question_pattern}\n\n`;
      md += `### Trả lời đã duyệt\n${item.approved_answer}\n\n`;
      md += `Risk: ${item.risk_level}\n\n---\n\n`;
    }
  }

  const out = path.resolve("exports/lpm_approved_cskh_answers.md");
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, md, "utf8");
  console.log(out);
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
