# HealthGrid BD

**Bangladesh Unified Healthcare Operating System** — an open-source, multi-tenant healthcare platform for Bangladeshi hospitals, clinics, and DGHS integration.

> Self + AI + Open Source development model. Hybrid Cloud + Local Hospital Server hosting.

---

## Vision

Every Bangladeshi hospital — from a 20-bed Upazila clinic to a 1,000-bed tertiary hospital — should be able to run on a single, FHIR-native, privacy-first operating system that connects to DGHS, supports Bangla + English, and works even when the internet goes down.

## What's inside

| Area | Technology |
| --- | --- |
| Web | Next.js (apps/web) |
| Mobile | Flutter (apps/mobile, deferred — see Hardware note) |
| Desktop (kiosk) | Tauri / Electron (apps/desktop, deferred) |
| Backend | NestJS (services/api) |
| Database | PostgreSQL 15 with Row Level Security |
| Standards | HL7 FHIR R4, DGHS SHS integration, OpenAPI 3.1 |
| Auth | OIDC, RBAC, per-tenant user directories |
| Localization | Bangla + English (i18next) |
| Infra | Docker, GitHub Actions, hybrid cloud + on-prem |

## Repository layout

```
healthgrid-bd/
├── apps/            # Web (Next.js), Mobile (Flutter), Desktop
├── services/        # api (NestJS)
├── packages/       # ui, contracts, fhir, config
├── database/        # migrations, seeds, schema
├── infrastructure/ # docker, cloud, on-premise, monitoring, backup
├── docs/            # architecture, db, api, security, clinical, deployment, product
├── tests/           # integration, e2e, security, tenant-isolation
└── .github/         # workflows, issue templates, PR template
```

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the complete 18-section project plan and [docs/SPRINT_1.md](docs/SPRINT_1.md) for the current sprint backlog.

## Quickstart (local development)

> Requires Node 20+, pnpm 9+, Docker, PostgreSQL 15.

```bash
git clone https://github.com/prantakrmkr/HealthGrid-BD.git
cd HealthGrid-BD
pnpm install
cp .env.example .env
# edit .env with your local secrets
docker compose up -d postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:4000/api
- API docs: http://localhost:4000/api/docs

## Hardware note (low-resource first)

The reference developer machine is a 4GB / i3-8130U laptop. To stay productive on that hardware, Sprint 1 deliberately defers Flutter and desktop builds. We build **Web + API + PostgreSQL** first; mobile and on-prem Docker stacks run on a cloud staging host. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) § Hardware constraints.

## Clinical safety

No incomplete feature is ever called production-ready. A patient-registration module that cannot merge duplicates is not production-ready. A billing module that cannot refund is not production-ready. We label clinical modules as:

- **EXPERIMENTAL** — sandbox only
- **PILOT** — single hospital, supervised
- **PRODUCTION** — DGHS-aligned, audited, signed off

See [docs/CLINICAL_WORKFLOWS.md](docs/CLINICAL_WORKFLOWS.md) for the lifecycle.

## Contributing

This is a Self + AI + Open Source project. We welcome contributions from clinicians, hospital IT staff, and engineers. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/SECURITY.md](docs/SECURITY.md) before sending a PR — patient data has special rules.

## License

[MIT](LICENSE) © HealthGrid BD contributors.

## Acknowledgements

Inspired by OpenMRS, Bahmni, HAPI FHIR, and the DGHS Bangladesh Health Information Architecture (BHIA) program.
