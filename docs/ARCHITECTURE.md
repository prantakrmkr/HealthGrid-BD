# HealthGrid BD — System Architecture

See [PROJECT_PLAN.md § 7](PROJECT_PLAN.md#7-system-architecture) for the high-level summary. This document is the deep dive.

---

## 1. Topology

### Logical layers

```
┌──────────────────────────────────────────────────────────────────────┐
│                         Presentation                                  │
│  Next.js (web)     Flutter (mobile, deferred)    Tauri (kiosk, def.)  │
└──────────────────────────────────────────────────────────────────────┘
                                  │  HTTPS / OIDC tokens / SHS sync
                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         API                                           │
│              NestJS (Fastify) — services/api                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Tenant   │→│ Auth/OIDC│→│  RBAC    │→│  Module   │→│ Response│ │
│  │ resolver │  │ guard    │  │  guard   │  │  (route)  │  │  filter │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
└──────────────────────────────────────────────────────────────────────┘
                                  │  SQL via Kysely (parameterized)
                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         Data                                          │
│  PostgreSQL 15 (RLS-enabled)                                          │
│  ┌─────────┐  ┌──────────┐  ┌─────────┐  ┌──────────┐  ┌──────────┐ │
│  │ tenants │  │ clinical │  │ audit   │  │ outbox    │  │  sync    │ │
│  │ + fac.  │  │  (FHIR)  │  │  (WORM) │  │  (SHS)    │  │  state   │ │
│  └─────────┘  └──────────┘  └─────────┘  └──────────┘  └──────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```

### Process model

- **`services/api`** is a single stateless Node process; horizontal scaling by cloning.
- **`apps/web`** is a Next.js app; SSR on the server, hydration on the client. No persistent server state.
- **Background workers** (SHS publisher, audit-log compaction, monthly report) run as separate Node processes inside the same NestJS codebase, invoked with `pnpm --filter @healthgrid/api worker:shs`.

---

## 2. Request lifecycle

```
1. Client sends HTTPS request with Authorization: Bearer <jwt>
2. NestJS global middleware:
   a. TenantResolver: hostname → tenant_id
   b. AuthGuard: validate JWT, attach user
   c. RlsMiddleware: SET LOCAL app.tenant_id = '<uuid>' on the DB session
   d. RolesGuard: check user roles against route metadata
3. Controller method executes; calls service; service calls Kysely.
4. Kysely issues SQL with parameterized queries. RLS filters rows.
5. Service writes audit_log row in the same transaction (if PHI write).
6. For SHS-publishable resources, also writes outbox row in same tx.
7. Transaction commits. Response serialized.
8. Async: SHS publisher drains outbox (separate process).
```

---

## 3. Module map (services/api/src)

```
src/
├── main.ts                  # Nest bootstrap, Fastify, Swagger, global pipes
├── app.module.ts            # Composes all feature modules
├── common/
│   ├── filters/             # HttpExceptionFilter
│   ├── interceptors/        # AuditInterceptor
│   ├── pipes/                # ZodValidationPipe
│   └── decorators/           # @Tenant(), @Roles(), @CurrentUser()
├── config/                  # ConfigModule (loads .env)
├── database/                # Kysely client, migrations runner
├── auth/                    # OIDC, JWT, refresh, sessions
├── tenants/                 # Tenant CRUD + bootstrap
├── facilities/              # Facilities + departments
├── users/                   # Users, role assignments
├── patients/                # (Sprint 2) Patient registry
├── encounters/              # (Sprint 3) Encounters
├── observations/            # (Sprint 4) Observations
├── pharmacy/                # (Sprint 5)
├── lab/                     # (Sprint 6)
│   ├── billing/              # (Sprint 7)
│   ├── shs/                  # (Sprint 8) Outbox + publisher
│   └── audit/                # (Sprint 1) Audit log writer
```

---

## 4. Web architecture (apps/web)

### Routing (App Router)

```
app/
├── [locale]/                # en | bn
│   ├── (public)/            # /login, /forgot-password
│   ├── (admin)/             # admin dashboard
│   │   ├── facilities/
│   │   ├── departments/
│   │   └── users/
│   ├── (clinical)/          # clinical workspaces (Sprint 2+)
│   └── layout.tsx           # locale + theme provider
├── api/                     # Next route handlers (BFF for OIDC token refresh)
```

### Data fetching

- Server Components for first-paint data; no client-side fetch for initial load.
- Client Components for interactive forms; mutate via API client.
- Token refresh handled by a BFF route handler at `/api/auth/refresh` so the refresh token never reaches the browser bundle.

---

## 5. Cross-cutting concerns

### Audit log
- Lives in `audit_log` table, its own schema, RLS-enabled.
- Written synchronously inside the same transaction as the PHI write.
- Hash-chained: each row includes `prev_hash` and `self_hash = sha256(prev_hash || row_json)`.
- Read access restricted; only `auditor` role can query without PHI.

### SHS outbox
- Lives in `shs_outbox` table.
- Each row: `(resource_type, resource_id, payload jsonb, status, attempts, next_attempt_at)`.
- Drained by `worker:shs` background process.
- On 24h failure, status flips to `failed`, alert fires.

### Localization
- Translation strings live in `packages/contracts/src/locales/{en,bn}/translation.json`.
- Web uses i18next; API returns server-side error messages with codes; client translates by code.

### Error handling
- Global `HttpExceptionFilter` produces `{ error: { code, message, details } }`.
- Error codes namespaced per module: `auth.invalid_credentials`, `tenants.not_found`.
- 5xx errors are sent to Sentry (cloud only).

---

## 6. Decisions log

| Decision | Chosen | Rejected | Date | Rationale |
| --- | --- | --- | --- | --- |
| Monorepo | pnpm workspaces | Lerna, Nx, Turborepo | 2026-01 | Native, fast, minimal config |
| ORM | Kysely | Prisma, TypeORM | 2026-01 | RLS-friendly, SQL-first |
| Web | Next.js 14 App Router | Remix, plain Vite | 2026-01 | RSC, ecosystem, route-level split |
| API | NestJS + Fastify | Express, plain Fastify | 2026-01 | DI, guards, Swagger |
| Auth | Self-hosted OIDC | Keycloak, Auth0 | 2026-01 | On-prem, no IdP lock-in |
| Multi-tenancy | Shared schema + RLS | Per-DB, per-schema | 2026-01 | Ops + reporting simplicity |
| Search | pg_trgm + pg_bigm | OpenSearch | 2026-01 | Defer heavy infra |
| i18n | i18next + ICU | next-intl, FormatJS direct | 2026-01 | Ecosystem, ICU MessageFormat |
| Validation | Zod | class-validator, Joi | 2026-01 | TS-native, infer types |
