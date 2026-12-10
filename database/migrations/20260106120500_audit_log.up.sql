-- 20260106120500_audit_log.up.sql
CREATE TABLE audit.log (
  id            BIGSERIAL PRIMARY KEY,
  tenant_id    UUID NOT NULL,
  user_id       UUID,
  action        TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id   UUID,
  payload       JSONB,
  prev_hash     BYTEA,
  self_hash     BYTEA NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_tenant_time ON audit.log(tenant_id, created_at DESC);
CREATE INDEX idx_audit_resource     ON audit.log(resource_type, resource_id);

-- Append-only: no UPDATE / DELETE without service role.
REVOKE UPDATE, DELETE ON audit.log FROM PUBLIC;
