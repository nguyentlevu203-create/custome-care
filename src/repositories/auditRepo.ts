import { query } from "../db/pool.js";
import { GuardrailResult } from "../types.js";

export async function saveAiRun(input: {
  vpageConversationId: string;
  vpageMessageId: string;
  difyConversationId?: string;
  queryText: string;
  answer: string;
  guardrail: GuardrailResult;
  dryRun: boolean;
  replied: boolean;
  rawResponse?: unknown;
}) {
  await query(
    `
    INSERT INTO ai_runs (
      vpage_conversation_id, vpage_message_id, dify_conversation_id, query, answer,
      intent, risk_level, guardrail_status, guardrail_reasons, dry_run, replied, raw_response
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12::jsonb)
    `,
    [
      input.vpageConversationId,
      input.vpageMessageId,
      input.difyConversationId ?? null,
      input.queryText,
      input.answer,
      input.guardrail.intent,
      input.guardrail.riskLevel,
      input.guardrail.pass ? "pass" : "blocked",
      JSON.stringify(input.guardrail.reasons),
      input.dryRun,
      input.replied,
      JSON.stringify(input.rawResponse ?? {})
    ]
  );
}

export async function saveGuardrailEvent(input: {
  vpageConversationId: string;
  vpageMessageId?: string;
  eventType: string;
  reasons: string[];
  content?: string;
}) {
  await query(
    `
    INSERT INTO guardrail_events (vpage_conversation_id, vpage_message_id, event_type, reasons, content)
    VALUES ($1,$2,$3,$4::jsonb,$5)
    `,
    [input.vpageConversationId, input.vpageMessageId ?? null, input.eventType, JSON.stringify(input.reasons), input.content ?? null]
  );
}

export async function createTicket(input: {
  vpageConversationId: string;
  vpageMessageId?: string;
  issueType: string;
  severity: string;
  description: string;
  assignedTeam?: string;
  rawContext?: unknown;
}) {
  const ticketCode = `LPM-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  await query(
    `
    INSERT INTO tickets (
      ticket_code, vpage_conversation_id, vpage_message_id, issue_type, severity,
      description, assigned_team, raw_context
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
    `,
    [
      ticketCode,
      input.vpageConversationId,
      input.vpageMessageId ?? null,
      input.issueType,
      input.severity,
      input.description,
      input.assignedTeam ?? "CSKH Lead",
      JSON.stringify(input.rawContext ?? {})
    ]
  );
  return ticketCode;
}

export async function listTickets() {
  return query("SELECT * FROM tickets ORDER BY created_at DESC LIMIT 100");
}

export async function getStats() {
  const rows = await query(`
    SELECT
      (SELECT COUNT(*) FROM conversations) AS conversations,
      (SELECT COUNT(*) FROM messages) AS messages,
      (SELECT COUNT(*) FROM ai_runs) AS ai_runs,
      (SELECT COUNT(*) FROM tickets WHERE status = 'open') AS open_tickets,
      (SELECT COUNT(*) FROM guardrail_events) AS guardrail_events
  `);
  return rows[0];
}
