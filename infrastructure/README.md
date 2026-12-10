# infrastructure/

Operational artifacts: Dockerfiles (root), cloud / on-prem manifests, monitoring, backup, runbooks.

## Subfolders

- `docker/` — shared base images, compose fragments.
- `cloud/` — staging cloud manifests (K8s or compose).
- `on-premise/` — single-hospital install / upgrade / restore runbooks.
- `monitoring/` — Prometheus / Loki / OTEL collector configs.
- `backup/` — WAL archive scripts, snapshot scripts, restore runbook.
- `runbooks/` — incident, rollback, SHS-outage, tenant-migration runbooks.

Most of this is filled in during Sprints 3+ when we wire up cloud staging
and the first on-prem pilot. Sprint 1 leaves the folder in place as a
placeholder so paths are stable from day one.
