-- 20260106120000_init_extensions.down.sql
-- Cannot DROP extensions safely if other objects depend on them.
-- We leave the extensions in place on rollback.
SELECT 1; -- no-op
