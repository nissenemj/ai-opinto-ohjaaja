CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS "Program" (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  institution TEXT NOT NULL,
  city TEXT NOT NULL,
  level TEXT NOT NULL,
  duration TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  prerequisites TEXT,
  outcomes TEXT,
  url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  embedding VECTOR(1536)
);

-- cosine distance index (pgvector)
CREATE INDEX IF NOT EXISTS program_embedding_idx
ON "Program" USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

CREATE INDEX IF NOT EXISTS program_tags_gin_idx
ON "Program" USING GIN (tags);

CREATE TABLE IF NOT EXISTS "ChatSession" (
  id UUID PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  profile_json JSONB,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS "ChatMessage" (
  id BIGSERIAL PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES "ChatSession"(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user','assistant','system')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "AdminUser" (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
