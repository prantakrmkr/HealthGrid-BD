---
name: Module promotion
about: Promote a clinical module (EXPERIMENTAL → PILOT or PILOT → PRODUCTION)
labels: ["clinical-review", "module-promotion"]
---

## Module

<!-- Which module is being promoted? -->

## From → To

- [ ] EXPERIMENTAL → PILOT
- [ ] PILOT → PRODUCTION

## Evidence

- [ ] End-to-end tests passing on the release branch
- [ ] Tenant-isolation tests passing
- [ ] Backup/restore drill completed within the last 90 days
- [ ] Audit log reviewed for 7 days of representative traffic (PILOT→PRODUCTION only)
- [ ] Clinician sign-off (linked issue / comment)
- [ ] Security review (linked issue / comment)
- [ ] Rollback plan documented in `infrastructure/runbooks/ROLLBACK.md`

## Post-promotion monitoring plan

<!-- What to watch for the first 7 days. -->

## Sign-offs

- [ ] Maintainer
- [ ] Clinician
- [ ] Security reviewer
