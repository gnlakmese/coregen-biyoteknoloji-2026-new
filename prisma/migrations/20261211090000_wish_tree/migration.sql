-- Apply once using a trusted database connection. No existing tables modified.
CREATE SCHEMA IF NOT EXISTS coregen_campaign;
REVOKE ALL ON SCHEMA coregen_campaign FROM PUBLIC;
CREATE TABLE IF NOT EXISTS coregen_campaign.settings (
  id integer PRIMARY KEY CHECK (id=2027), active boolean NOT NULL DEFAULT true,
  popup boolean NOT NULL DEFAULT true, banner boolean NOT NULL DEFAULT true, menu boolean NOT NULL DEFAULT true,
  opens_at timestamptz NOT NULL DEFAULT '2026-12-27T17:00:00Z' CHECK (opens_at >= '2026-12-27T17:00:00Z'),
  starts_at timestamptz NOT NULL DEFAULT '2026-12-11T21:00:00Z'
);
INSERT INTO coregen_campaign.settings(id) VALUES(2027) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS coregen_campaign.wishes (
  id uuid PRIMARY KEY, token_hash text NOT NULL UNIQUE, ornament smallint NOT NULL CHECK(ornament BETWEEN 0 AND 23),
  name text CHECK(char_length(name)<=100), country text CHECK(char_length(country)<=80), wish text NOT NULL CHECK(char_length(wish) BETWEEN 1 AND 500),
  email text CHECK(char_length(email)<=254), public_ok boolean NOT NULL DEFAULT false, video_ok boolean NOT NULL DEFAULT false,
  email_ok boolean NOT NULL DEFAULT false, approved boolean NOT NULL DEFAULT false, source text NOT NULL,
  locale text NOT NULL CHECK(locale IN ('tr','en')), created_at timestamptz NOT NULL DEFAULT now(),
  notified_at timestamptz, CHECK(NOT email_ok OR email IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS wish_created_idx ON coregen_campaign.wishes(created_at DESC,id);
CREATE INDEX IF NOT EXISTS wish_approved_idx ON coregen_campaign.wishes(created_at DESC) WHERE approved AND public_ok;
CREATE TABLE IF NOT EXISTS coregen_campaign.rates (key text NOT NULL, bucket bigint NOT NULL, hits integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(key,bucket));
ALTER TABLE coregen_campaign.rates ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS wish_rate_created_idx ON coregen_campaign.rates(created_at);
CREATE TABLE IF NOT EXISTS coregen_campaign.counter (id integer PRIMARY KEY CHECK(id=2027), total bigint NOT NULL DEFAULT 0 CHECK(total>=0));
INSERT INTO coregen_campaign.counter(id,total) SELECT 2027,count(*) FROM coregen_campaign.wishes ON CONFLICT DO NOTHING;
-- Private schema, never expose to PostgREST. Prisma's trusted owner connection is the only application access.
ALTER TABLE coregen_campaign.wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE coregen_campaign.rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE coregen_campaign.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE coregen_campaign.counter ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA coregen_campaign FROM PUBLIC;
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
    EXECUTE 'REVOKE ALL ON SCHEMA coregen_campaign FROM anon';
    EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA coregen_campaign FROM anon';
  END IF;
  IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
    EXECUTE 'REVOKE ALL ON SCHEMA coregen_campaign FROM authenticated';
    EXECUTE 'REVOKE ALL ON ALL TABLES IN SCHEMA coregen_campaign FROM authenticated';
  END IF;
END $$;
