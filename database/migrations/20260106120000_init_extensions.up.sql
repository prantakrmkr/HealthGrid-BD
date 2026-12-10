-- 20260106120000_init_extensions.up.sql
-- Enable required PostgreSQL extensions.

CREATE EXTENSION IF NOT EXISTS pgcrypto;     -- gen_random_uuid(), digest()
CREATE EXTENSION IF NOT EXISTS uuid-ossp;    -- uuid_generate_v4() (legacy callers)
CREATE EXTENSION IF NOT EXISTS pg_trgm;      -- trigram search (Bangla + Latin)
CREATE EXTENSION IF NOT EXISTS btree_gin;    -- composite GIN indexes
-- pg_bigm is installed separately on production; not in core PG.
