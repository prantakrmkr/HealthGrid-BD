# HealthGrid BD — Coding Standards

See [PROJECT_PLAN.md § 8](PROJECT_PLAN.md#8-technology-stack) for the high-level summary. This document is the deep dive.

---

## 1. Tooling

| Tool | Purpose |
| --- | --- |
| pnpm 9 | Monorepo + package install |
| TypeScript 5.6 | Type safety |
| ESLint 9 | Lint |
| Prettier 3 | Format |
| Vitest | Unit tests |
| NestJS e2e | Integration tests |
| Playwright | Web e2e tests |
| Kysely | SQL builder |
| Zod | Runtime validation |
| i18next | Localization |
| OpenTelemetry | Telemetry |

---

## 2. TypeScript rules
- `strict: true`, `noImplicitAny: true`, `noUnusedLocals: true`.
- Use `type` for unions, `interface` for objects with implementation intent.
- No `any` in production code; `unknown` + narrowing only.
- No `// @ts-ignore`; fix the type or `// @ts-expect-error` with a reason.

---

## 3. Naming
- Files: `kebab-case.ts` (e.g., `tenant-resolver.ts`).
- Components: `PascalCase` (e.g., `PatientCard.tsx`).
- Functions: `camelCase`.
- Constants: `SCREAMING_SNAKE_CASE`.
- DB tables / columns: `snake_case`.
- Environment variables: `SCREAMING_SNAKE_CASE`.

---

## 4. Module structure (NestJS)

Each feature module has:
```
<feature>/
├── dto/             # Zod schemas + TS types
├── <feature>.module.ts
├── <feature>.controller.ts
├── <feature>.service.ts
├── <feature>.repository.ts     # Kysely queries
└── __tests__/
```

---

## 5. SQL rules
- Always use Kysely's query builder. No string interpolation.
- Wrap multi-statement writes in a transaction.
- After every tenant-scoped insert/update/delete, the audit row is written in the same transaction.
- Every migration has a paired `*.down.sql`.

---

## 6. Testing
- Unit: business logic in services; mocks for DB.
- Integration: NestJS e2e against a real Postgres in a docker container started by the test runner.
- Tenant-isolation: every tenant-scoped table has a paired test.
- E2E: Playwright against the running web + api.
- Coverage gate: no PR may reduce coverage below the branch baseline.

---

## 7. Commit messages

Conventional Commits:
```
feat(api): add patient registration endpoint
fix(web): correct Bangla numerals in date picker
docs: add FHIR mapping
chore(deps): bump NestJS to 10.4
refactor(api): extract tenant resolver
```

---

## 8. PR rules
- One feature per PR.
- Title matches commit message convention.
- Description follows the PR template.
- AI-generated diffs are marked in the description.
- CI green.
- One human review; clinical changes also need clinician review.
