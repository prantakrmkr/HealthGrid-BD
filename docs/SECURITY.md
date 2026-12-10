# HealthGrid BD — Security

See [PROJECT_PLAN.md § 11](PROJECT_PLAN.md#11-security--privacy) and [§ 12](PROJECT_PLAN.md#12-authentication--authorization) for the high-level summary. This document is the deep dive.

---

## 1. Threat model

| Threat | Vector | Control |
| --- | --- | --- |
| Cross-tenant data leak | API bug; bad query | RLS + tenant-isolation integration tests + RLS-aware SQL review |
| PHI exfiltration | Insider with read access | Audit log + role-based export limits + watermarked exports |
| Token theft | XSS / stolen cookie | HttpOnly + Secure + SameSite=strict cookies; short-lived access tokens |
| Privilege escalation | Bad RBAC | RolesGuard on every route; role-assignment itself audited |
| Broken auth | Weak passwords; brute force | bcrypt 12; 5-try lockout; optional 2FA TOTP for admins |
| Injection | SQL, NoSQL, command | Kysely parameterized queries; no string interpolation in SQL; no `eval` |
| Vulnerable deps | npm packages | Dependabot + `pnpm audit --prod` blocking in CI |
| Audit log tampering | Insider with DB write | Hash-chained rows; WORM-style storage; `audit` role only |
| Data loss | Disk failure,误 delete | WAL archive + daily snapshot + quarterly restore drill |
| Offline sync conflict | Concurrent writes | Version vectors + last-write-wins with clinician review flag |

---

## 2. Authentication

### Password storage
- bcrypt cost 12.
- Never log passwords (even hashed) in audit log.
- Password reset: signed token, 15-minute expiry, single use.

### Tokens
- Access token: JWT, 15 min, HS256 (Sprint 1) → RS256 with JWKS (Sprint 2).
- Refresh token: opaque, 7-day rolling, server-stored with `family_id` for rotation detection.
- Token theft detection: if a refresh token from an active family is reused after rotation, the whole family is revoked.

### Cookies (web)
- `access_token`: HttpOnly, Secure, SameSite=Strict, 15 min.
- `refresh_token`: HttpOnly, Secure, SameSite=Strict, 7 days.
- Path scoped: refresh token only sent to `/api/auth/refresh`.

---

## 3. Authorization

### RBAC
- Roles are tenant-scoped; assignments are scoped to (tenant, facility, department).
- `super-admin` exists only on the bootstrap tenant; cannot be created via API.
- Role codes are stable identifiers; display names are localized.

### Permission model
- Permissions are not stored directly; they are derived from role codes via a static map in `services/api/src/rbac/permissions.ts`.
- Adding a permission is a code change; adding a role is a seed migration.

---

## 4. Audit log

- Written in the same transaction as the PHI write.
- Hash-chained: `self_hash = sha256(prev_hash || canonical_json(row))`.
- Periodic verification job recomputes hashes and alerts on mismatch.
- Retention: 7 years (Bangladesh standard, configurable per tenant).

---

## 5. Encryption

- At rest: PostgreSQL volume encryption (LUKS for on-prem; cloud provider volume encryption).
- In transit: TLS 1.2+; HSTS on web; TLS terminated at the API.
- Field-level encryption: not used by default; PHI fields are encrypted by volume, not by column, to keep queries fast.

---

## 6. Data residency

- On-prem: all PHI stays on-prem; only aggregate metrics (no PHI) leave.
- Cloud staging: PHI stays in a Bangladeshi data center where possible.
- Cross-border telemetry: sentry/otel DSNs configurable; can be disabled for on-prem.

---

## 7. Disclosure

- See [SECURITY.md](../SECURITY.md) (root) for reporting process.
- Disclosures are acknowledged within 48 hours, triaged within 7 days, patched per severity SLA.

---

## 8. Pen-test readiness checklist (before PILOT)

- [ ] OWASP ASVS L2 self-assessment complete.
- [ ] Tenant-isolation tests cover every tenant-scoped table.
- [ ] Auth flows tested with bad JWT, expired, replayed, cross-tenant.
- [ ] Rate limiter tested.
- [ ] Audit log can be verified to be unbroken.
- [ ] Backup restore drill completed in < 1 hour.
