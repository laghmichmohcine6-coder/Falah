# Phase 02.3 — practical governance resolution

Private development is now separated from reviewed/public/AI knowledge. This is a scoped governance revision for a different operation, not removal of the existing production approval workflow. Previous reports and review history remain intact.

## What changed

- Reused `KnowledgeStore`, the existing adapters, immutable typed records, citations, transactions and original-file checks. Added the `local-development` store classification, a narrow source-specific permission policy and explicit founder decision receipts. No parallel knowledge architecture or public endpoint.
- Migration `004_local_development.sql` adds append-only local decision/import associations and exact notice/attribution custody. Store classification is immutable in SQL and at runtime; reopening local data as production fails.
- Local records stay DRAFT. Review promotion, public exports and AI eligibility reject the local classification even if a record flag or source permission is changed. Founder responsibility covers acquisition/custody/technical/source-documentation decisions, with no professional qualifications claimed and no insertion into the reviewer register.
- The four conceptual levels reuse existing workflows: LOCAL_DEVELOPMENT is private custody; VERIFIED_KNOWLEDGE requires applicable source/permission/technical/content reviews; PUBLIC_KNOWLEDGE requires explicit publication approval; AI_KNOWLEDGE additionally requires the intended machine-use rights. No redundant record state machine was added.

## Source decisions

Tanzil's [published verbatim-copy terms](https://tanzil.net/docs/Text_License), full supplied notice and [official metadata](https://tanzil.net/docs/Quran_Metadata) support the proposed unchanged private SQLite copy with attribution, link, retained original files/notices and no canonical modification. The XML's supplied `cc-by` declaration and copyright are retained without inventing a license version. This is scoped permission evidence; local hashes do not certify religious authenticity. The exact operation and bounded command are in [LOCAL_DEVELOPMENT_POLICY.md](LOCAL_DEVELOPMENT_POLICY.md).

QuranEnc's [current terms](https://quranenc.com/en/pdf), [portal](https://quranenc.com/) and [about page](https://quranenc.com/en/home/about) were checked. The retained metadata identifies Rowwad's team, version and cooperating institutions; those facts do not explicitly identify the required publisher. We do not assume private copies are exempt from conditional attribution. Rowwad's new local import remains blocked while that requirement/private-processing scope is unresolved; its existing files and prepared artifacts remain unchanged. A concise [founder inquiry](QURANENC_ATTRIBUTION_INQUIRY.md) is drafted and **not sent**. This does not block Tanzil or owned synthetic development.

## Actual execution status

The founder-specific Tanzil confirmation was requested separately because the task explicitly requires genuine decisions. No confirmation or professional approval is inferred from this report. Until that confirmation is received, actual newly imported local counts are **0 surahs, 0 ayahs, 0 translations**. The isolated mechanism is ready; real import/idempotency/rollback are NOT TESTED before authorization. The default production knowledge store has **0 religious records**, and public/AI eligible counts remain **0**. No source is labeled independently authentic or scholarly reviewed.

One scoped founder action authorizes private Tanzil custody and integrity/idempotency/rollback tests:

```powershell
npm.cmd run knowledge -- local-import tanzil-quran --confirm-tanzil-private-development
```

It authorizes no verified/public status, real search indexing, normalization, scholarly certification or AI use. No acquired file needs downloading again. After an actual decision/import, `npm.cmd run knowledge -- local-verify` checks the stored canonical records, real reimport idempotency and a late rollback in a separate in-memory local-development store using that same explicit decision.

## Validation and handoff

Existing 189 tests are preserved. New tests cover explicit/scoped decisions, immutable source and attribution custody, idempotency, rollback, classification persistence, rejected promotion, public/AI exclusions, production-path rejection and source-specific publisher handling. Frontend isolation includes local DB/decision/policy routes. Detailed executed results are in VALIDATION.md and `knowledge/reports/phase-02.3-validation.json`.

No new npm audit is claimed: the registry was unavailable in Phase 02.2 and no dependencies changed, so the known blocked operation was not repeated. No source downloads, messages, user data collection, frontend redesign, deployment, push or purchases occurred. No founder visual approval or complete manual accessibility review is recorded.

Phase 03 technical planning can distinguish search implementation and owned synthetic tests from real indexing, public search and AI retrieval. Each later operation needs its own applicable permission/authorization; none is implemented here. Next-source priorities are in [NEXT_SOURCE_PLAN.md](NEXT_SOURCE_PLAN.md), with HadeethEnc first subject to exact edition/field rights and scholarly review.

## Final technical evidence and changed files

PASS: 198 automated tests (189 retained + nine new), strict TypeScript, ESLint, formatting, content checks, production build and four production smoke cases. PASS: 15 private-path checks each against dev and preview; the new guard closes the nonexistent-path SPA fallback while retaining the original denies. Default production integrity remains ok with zero content/public/retrieval records. Actual real local ingestion and its real idempotency/rollback remain NOT TESTED pending explicit founder confirmation; synthetic transaction and isolation tests pass. No unresolved FAIL remains.

Created `knowledge/core/local-policy.ts`, `local-development.ts`, migration 004, `tests/knowledge-local.spec.ts`, the scoped policy/inquiry/next-source documents and this report. Updated the existing store/import/review/types/CLI, Vite private-file middleware, isolation tests, package test script/knowledge tsconfig, README and governance/validation docs. No canonical dataset, dependency version, previous migration or previous review history was changed. No founder receipt or real development DB was created before confirmation.

The live local development URL is http://127.0.0.1:5177/. Preview was used for verification only. No public deployment occurred.
