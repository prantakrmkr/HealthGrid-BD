# HealthGrid BD — Deployment

See [PROJECT_PLAN.md § 15](PROJECT_PLAN.md#15-hybrid-deployment-strategy) for the high-level summary. This document is the deep dive.

---

## 1. Hardware constraints (the founder's machine)

The reference developer machine is a **4 GB / Intel Core i3-8130U** laptop. This shapes Sprint 1:

| Workload | Where it runs |
| --- | --- |
| Web (Next.js dev server) | Local — fine on 4 GB |
| API (NestJS dev server) | Local — fine on 4 GB |
| PostgreSQL 15 (docker) | Local — fine on 4 GB |
| Flutter (mobile) | Deferred to cloud staging host (Sprint 5+) |
| Desktop (Tauri/Electron) | Deferred to cloud staging host (Sprint 5+) |
| Redis | Deferred (Sprint 3) — in-memory throttler in Sprint 1 |
| Multi-container compose | Local: only postgres; full stack uses `--profile full` on cloud |
| Monitoring stack (Prometheus/Loki/Jaeger) | Cloud only — local uses `/healthz` |

This is not a compromise. It is a design choice: the system must be developable on modest hardware so that any contributor with a basic laptop can participate.

---

## 2. Local development

```bash
git clone https://github.com/prantakrmkr/HealthGrid-BD.git
cd HealthGrid-BD
pnpm install
cp .env.example .env
# edit .env (at minimum POSTGRES_PASSWORD, JWT_SECRET, REFRESH_TOKEN_SECRET)
docker compose up -d postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:4000/api
- API docs: http://localhost:4000/api/docs
- Postgres: localhost:5432

---

## 3. Cloud staging

- Cluster: managed K8s on a Bangladeshi cloud provider (e.g., BDIX-connected DC) or self-hosted k3s.
- Images: pushed to GHCR from CI, deployed by Argo CD.
- Database: managed PostgreSQL or self-hosted with WAL archiving to S3.
- DNS: `*.staging.healthgrid-bd.org` → tenant hostnames → API and web ingress.

### Quick deploy

```bash
# from CI on tag push
pnpm --filter @healthgrid/api docker:build
docker tag healthgrid-api:<tag> ghcr.io/prantakrmkr/healthgrid-api:<tag>
docker push ghcr.io/prantakrmkr/healthgrid-api:<tag>
# Argo CD picks up the new tag and rolls out
```

---

## 4. On-prem (single hospital)

### Server requirements
- 8 vCPU / 32 GB RAM / 1 TB SSD, RAID-1
- UPS, generator-backed power
- Local NAS for nightly backup
- Outbound internet (for SHS submission, off-site backup); not required for clinical work

### Stack
- `docker compose -f docker-compose.prod.yml up -d`
- Single-tenant: one row in `tenants`, the hospital's own.
- PostgreSQL on the same host (no network hop).
- API + web on the same host behind nginx.
- Backups: WAL archive every 5 min to NAS + nightly full to cold storage.

### Runbooks
- `infrastructure/on-premise/INSTALL.md`
- `infrastructure/on-premise/UPGRADE.md`
- `infrastructure/on-premise/RESTORE.md`
- `infrastructure/backup/RESTORE.md`

---

## 5. CI/CD pipeline

```
Push to PR  → lint → typecheck → unit → integration → tenant-isolation
Merge to main → build images → push GHCR → tag release → deploy staging
Tag vX.Y.Z   → deploy prod (manual approve for on-prem; auto for staging)
```

---

## 6. Backup & restore

| Item | Frequency | Target | Retention |
| --- | --- | --- | --- |
| WAL archive | every 5 min | S3/NAS | 7 days |
| Full snapshot | daily 02:00 | S3 + cold | 90 days |
| Monthly snapshot | 1st of month | cold | 7 years |
| Restore drill | quarterly | sandbox env | n/a |

---

## 7. Secrets

- Local dev: `.env` (git-ignored).
- Cloud: sealed-secrets or external secrets + KMS.
- On-prem: `/etc/healthgrid/secrets.env` (chmod 600, root-only); never synced to git.
- DGHS sandbox credentials live only in the secret store, never in code.

---

## 8. Runbooks

- `infrastructure/runbooks/INCIDENT.md`
- `infrastructure/runbooks/ROLLBACK.md`
- `infrastructure/runbooks/SHS-OUTAGE.md`
- `infrastructure/runbooks/TENANT-MIGRATION.md`
