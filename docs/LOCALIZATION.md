# HealthGrid BD — Localization

See [PROJECT_PLAN.md § 13](PROJECT_PLAN.md#13-localization-bangla--english) for the high-level summary. This document is the deep dive.

---

## 1. Locales

- `en` — English (fallback)
- `bn` — Bangla (Bangladesh)
- Future locales (`as`, `ur`) must not require code changes.

---

## 2. What gets localized

| Layer | Localized |
| --- | --- |
| Web UI strings | Yes |
| Mobile UI strings | Yes (when mobile ships) |
| API error messages | No — API returns codes; client translates |
| Enum display names | Yes |
| Dates | Yes (`Intl.DateTimeFormat` ICU) |
| Numbers | Yes (`Intl.NumberFormat` ICU) |
| Currency | Yes — `৳` with Bangla numerals |
| Addresses | Stored as-is (Bangla or English) |
| Names | Stored as-is; search across both scripts |
| FHIR JSON | No (uses FHIR codes) |
| Audit log technical entries | No |

---

## 3. String extraction

```bash
pnpm i18n:extract   # pulls strings into en/translation.json
```

Workflow:
1. Developer writes `t('patient.register.title')`.
2. Extraction script appends to `en/translation.json`.
3. Bangla translator fills `bn/translation.json`.
4. Native speaker reviews.
5. CI test fails if any key is missing in `bn`.

---

## 4. Number / date formatting

Always use ICU:

```ts
new Intl.NumberFormat('bn-BD').format(1234.56);   // "১,২৪৩.৫৬"
new Intl.DateTimeFormat('bn-BD', { dateStyle: 'medium' }).format(new Date());
new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT' }).format(500);  // "৳ ৫০০.০০"
```

Never hand-roll numeral conversion; Node 20+ supports `bn-BD` in ICU.

---

## 5. RTL

Bangla is LTR. No RTL layout needed in v1.

---

## 6. Fallback

- Missing Bangla string → falls back to English.
- CI test fails the build if a missing Bangla key is introduced.
- Translator-issued PRs use the label `i18n`.
