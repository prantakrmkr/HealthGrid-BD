# HealthGrid BD — Contributing

First: thank you. HealthGrid BD is a public-good healthcare project for Bangladesh, and every contribution — code, docs, translations, clinical review — directly helps the people who depend on these systems.

Before you send a PR, please read:

1. [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) — overall direction and 18-section plan
2. [docs/SECURITY.md](docs/SECURITY.md) — patient-data rules (this one is mandatory)
3. [docs/CLINICAL_WORKFLOWS.md](docs/CLINICAL_WORKFLOWS.md) — clinical safety lifecycle
4. [docs/CODING_STANDARDS.md](docs/CODING_STANDARDS.md) — style, linting, test thresholds

## Development model

**Self + AI + Open Source**. We use AI pair-programming heavily. PRs are still authored, reviewed, and signed off by humans. AI-generated diffs must be marked in the PR description ("Generated with Copilot/Claude/GPT — reviewed by <you>").

## Getting started

```bash
git clone https://github.com/prantakrmkr/HealthGrid-BD.git
cd HealthGrid-BD
pnpm install
cp .env.example .env
# fill in local values
docker compose up -d postgres
pnpm db:migrate && pnpm db:seed
pnpm dev
```

Node 20+, pnpm 9+ required. On a low-RAM machine (4GB), only run `web` + `api` + `postgres` — see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) § Hardware constraints.

## Branches & PRs

- `main` — releaseable; protected
- `feat/<scope>-<short-desc>` — feature work
- `fix/<scope>-<short-desc>` — bug fixes
- `docs/<short-desc>` — docs only
- `chore/<short-desc>` — tooling, deps

Open a PR into `main`. The PR template must be filled in completely. CI must be green. At least one human review is required; clinical changes also need a clinician review (tag `clinical-review`).

## Commit messages

We follow Conventional Commits:

```
feat(api): add patient-registration endpoint
fix(web): correct Bangla numerals in date picker
docs: add DGHS integration notes
chore(deps): bump NestJS to 10.4
```

## Testing thresholds

- Unit tests for all business logic in `services/api`
- Integration tests for every API endpoint (NestJS e2e)
- Tenant-isolation tests must pass (see `tests/tenant-isolation`)
- Playwright e2e for any UI flow that touches patient data
- New code must not reduce coverage below the current branch baseline

## Clinical safety labels

Every clinical PR must declare a lifecycle label in the PR description:

- `EXPERIMENTAL` — sandbox only
- `PILOT` — single hospital, supervised
- `PRODUCTION` — DGHS-aligned, audited, signed off

Do not promote a module to PRODUCTION without a sign-off issue linked.

## Translations

Bangla strings live in `packages/contracts/src/locales/bn/`. Have a native Bangla speaker review translations before merging. Machine translation is acceptable as a starting point but must be reviewed.

## Licensing

By contributing, you agree that your contributions are licensed under the MIT license of this repository.
