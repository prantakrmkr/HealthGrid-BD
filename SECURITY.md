# HealthGrid BD — Security Policy

This project handles patient health information (PHI). Security is not optional.

## Supported versions

| Version | Status |
| --- | --- |
| 0.x (current) | active development |

## Reporting a vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Email: security@healthgrid-bd.org with a description, reproduction steps, and (if possible) a proof of concept.

We will acknowledge within 48 hours, aim to triage within 7 days, and publish a fix and CVE as needed.

## Patient data rules

1. **No real PHI in tickets, PRs, screenshots, or test data.** Use the synthetic datasets in `database/seeds/` only.
2. **No real PHI in AI prompts.** When using AI assistants, never paste real patient names, NIDs, phone numbers, or addresses.
3. **Default to denial.** Every endpoint requires authentication and tenant resolution. No anonymous reads.
4. **RLS is mandatory.** Any query that joins a tenant-scoped table must rely on PostgreSQL Row Level Security, not application code, for isolation.
5. **Audit everything.** Reads and writes of PHI must produce an audit-log entry.

## Threat model summary

| Threat | Control |
| --- | --- |
| Cross-tenant data leak | Per-tenant RLS policies, integration tests in `tests/tenant-isolation` |
| Token theft | Short-lived access tokens (15 min), refresh rotation, secure cookies (web) |
| Privilege escalation | RBAC enforced at API and database level |
| Insider data export | Audit log + role-based export limits |
| Offline sync conflicts | Last-write-wins with version vectors; flagged for clinician review |

See [docs/SECURITY.md](docs/SECURITY.md) for the full document.
