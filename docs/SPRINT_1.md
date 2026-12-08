# Sprint 1 — Platform Foundation

**Goal**: A developer can clone, install, run web + api + postgres locally, register a tenant, log in as admin, and create a facility — in Bangla or English.

**Duration**: 2 weeks (2026-01-06 → 2026-01-19)

**Branch**: `feat/sprint-1-platform-foundation`

---

## Definition of done (per task)

- Code merged to `main` via a PR with one human review.
- CI green: lint, typecheck, unit, integration, tenant-isolation.
- Documentation updated.
- No `EXPERIMENTAL` label removed without explicit upgrade note.

---

## Tasks

### T1. Monorepo workspace & package configuration
- pnpm workspaces, root `package.json`, `tsconfig.base.json`, `.gitignore`, `.editorconfig`, `.prettierrc`.
- Directory layout: `apps/`, `services/`, `packages/`, `database/`, `infrastructure/`, `docs/`, `tests/`, `.github/`.
- Root scripts: `dev`, `build`, `lint`, `test`, `db:migrate`, `db:seed`.

### T2. Next.js Web Application setup
- `apps/web` with Next.js 14 App Router, TypeScript, Tailwind.
- Pages: `/`, `/login`, `/admin`, `/admin/facilities`.
- API client wrapper using `NEXT_PUBLIC_API_BASE_URL`.
- i18next initialized with `en` + `bn`.

### T3. NestJS Backend setup
- `services/api` with NestJS 10, TypeScript, Fastify adapter.
- Global prefix `/api`, Swagger at `/api/docs`.
- Health endpoints `/healthz`, `/readyz`.
- Config module reading `.env`.
- Database connection via Kysely.

### T4. PostgreSQL migration & RLS tests
- Initial migration: `tenants`, `facilities`, `users`, `roles`, `role_assignments`.
- RLS enabled and forced on every tenant-scoped table.
- Tenant-isolation test in `tests/tenant-isolation`.

### T5. OIDC authentication integration
- Auth module in `services/api`.
- Endpoints: `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/revoke`, `/auth/me`.
- JWT access (15 min) + refresh (7d, rotating).
- bcrypt cost 12.

### T6. Hospital tenant registration
- `POST /tenants` (super-admin only on bootstrap tenant).
- `GET /tenants/:id`.
- Initial bootstrap tenant seeded from `database/seeds/`.

### T7. Facility & department management
- `POST /facilities`, `GET /facilities`, `PATCH /facilities/:id`.
- `POST /facilities/:id/departments`.
- All scoped to current tenant.

### T8. Role-based access control
- Default role catalog seeded.
- `@Roles()` decorator + `RolesGuard`.
- `POST /users/:id/roles` to assign a role scoped to (tenant, facility, department).

### T9. Bangla + English localization
- `packages/contracts/src/locales/{en,bn}/translation.json`.
- `pnpm i18n:extract` script.
- Missing-key test in CI.
- Web UI toggle persisted in cookie.

### T10. CI pipeline & automated tests
- GitHub Actions workflow: lint → typecheck → unit → integration → tenant-isolation → build images.
- Dependabot enabled.
- PR template, issue templates, CODEOWNERS.

---

## Out of scope for Sprint 1

- Patient registry (Sprint 2).
- Encounters (Sprint 3).
- Mobile app (Sprint 5+).
- DGHS SHS publish (Sprint 8).
- Redis cache (Sprint 3).
- Observability stack beyond healthchecks (Sprint 4).

---

## Risks

| Risk | Mitigation |
| --- | --- |
| Low-RAM dev machine cannot run all three services | Only web + api + postgres locally; mobile and heavy docker on cloud staging |
| RLS policy bugs slip through | Tenant-isolation tests in CI; manual SQL review checklist |
| OIDC self-host has subtle bugs | Use proven JWT libraries; no custom crypto; pen-test before PILOT |
| Bangla translation quality | Native speaker review; no merge without sign-off |

---

## Demo script (end of Sprint 1)

1. `git clone && pnpm install && cp .env.example .env && docker compose up -d postgres`
2. `pnpm db:migrate && pnpm db:seed`
3. `pnpm dev`
4. Open `http://localhost:3000` → switch to Bangla → log in as `admin@bootstrap.healthgrid-bd.org`.
5. Create a facility → create a department → assign a user to a role.
6. Show tenant-isolation test passing.
7. Show CI green on the PR.
