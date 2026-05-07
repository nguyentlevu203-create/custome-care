CREATE TABLE IF NOT EXISTS conversations (
  id BIGSERIAL PRIMARY KEY,
  vpage_conversation_id TEXT UNIQUE NOT NULL,
  page_id TEXT,
  recipient_id TEXT,
  channel_type TEXT,
  dify_conversation_id TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  last_seen_message_id TEXT,
  last_customer_message_at BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id BIGSERIAL PRIMARY KEY,
  vpage_message_id TEXT UNIQUE,
  vpage_conversation_id TEXT NOT NULL,
  direction TEXT NOT NULL,
  sender_type TEXT,
  content TEXT,
  raw_payload JSONB,
  created_at_unix BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_runs (
  id BIGSERIAL PRIMARY KEY,
  vpage_conversation_id TEXT NOT NULL,
  vpage_message_id TEXT,
  dify_conversation_id TEXT,
  query TEXT NOT NULL,
  answer TEXT,
  intent TEXT,
  risk_level TEXT,
  guardrail_status TEXT,
  guardrail_reasons JSONB DEFAULT '[]'::jsonb,
  dry_run BOOLEAN NOT NULL DEFAULT TRUE,
  replied BOOLEAN NOT NULL DEFAULT FALSE,
  raw_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tickets (
  id BIGSERIAL PRIMARY KEY,
  ticket_code TEXT UNIQUE NOT NULL,
  vpage_conversation_id TEXT NOT NULL,
  vpage_message_id TEXT,
  issue_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  assigned_team TEXT,
  raw_context JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guardrail_events (
  id BIGSERIAL PRIMARY KEY,
  vpage_conversation_id TEXT NOT NULL,
  vpage_message_id TEXT,
  event_type TEXT NOT NULL,
  reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
  content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(vpage_conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_runs_conversation ON ai_runs(vpage_conversation_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
