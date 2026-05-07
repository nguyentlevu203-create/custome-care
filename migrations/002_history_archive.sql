CREATE TABLE IF NOT EXISTS conversation_archive (
  id BIGSERIAL PRIMARY KEY,
  vpage_conversation_id TEXT UNIQUE NOT NULL,
  page_id TEXT,
  recipient_id TEXT,
  channel_type TEXT,
  started_at BIGINT,
  updated_at BIGINT,
  raw_payload JSONB,
  imported_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS message_archive (
  id BIGSERIAL PRIMARY KEY,
  vpage_message_id TEXT UNIQUE,
  vpage_conversation_id TEXT NOT NULL,
  direction TEXT NOT NULL,
  sender_role TEXT,
  content TEXT,
  content_masked TEXT,
  created_at_unix BIGINT,
  raw_payload JSONB,
  imported_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS qa_candidates (
  id BIGSERIAL PRIMARY KEY,
  vpage_conversation_id TEXT NOT NULL,
  customer_question TEXT NOT NULL,
  human_answer_original TEXT NOT NULL,
  human_answer_masked TEXT,
  ai_rewritten_answer TEXT,
  intent TEXT,
  risk_level TEXT DEFAULT 'low',
  product_mentions TEXT[],
  quality_score NUMERIC DEFAULT 0,
  claim_risk BOOLEAN DEFAULT FALSE,
  price_risk BOOLEAN DEFAULT FALSE,
  pii_removed BOOLEAN DEFAULT FALSE,
  approval_status TEXT DEFAULT 'pending',
  reviewer_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS approved_answer_library (
  id BIGSERIAL PRIMARY KEY,
  intent TEXT NOT NULL,
  customer_question_pattern TEXT NOT NULL,
  approved_answer TEXT NOT NULL,
  source_conversation_id TEXT,
  source_qa_candidate_id BIGINT,
  product_scope TEXT[],
  channel_scope TEXT[],
  risk_level TEXT DEFAULT 'low',
  approval_status TEXT DEFAULT 'approved',
  approved_by TEXT,
  effective_from DATE,
  effective_to DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_message_archive_conversation ON message_archive(vpage_conversation_id);
CREATE INDEX IF NOT EXISTS idx_qa_candidates_status ON qa_candidates(approval_status);
