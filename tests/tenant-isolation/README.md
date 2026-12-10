# tests/tenant-isolation

PostgreSQL Row Level Security tests. The CI job runs `node tests/tenant-isolation/run.js` after applying every `*.up.sql` migration and the bootstrap seed.

## What it checks

1. With `app.tenant_id` set to tenant A on the connection, only rows with `tenant_id = A` are visible.
2. An INSERT that tries to write a row for tenant B while the connection is scoped to tenant A is rejected.
3. An UPDATE that tries to move a row from tenant A to tenant B is rejected.
4. The bootstrap super-admin tenant (`00000000-…`) cannot read rows of any other tenant.

These tests must pass on every PR. They are the safety net that lets us trust RLS over application code for tenant isolation.
