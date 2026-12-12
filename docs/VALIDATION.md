# Phase 02 current local validation

| Check                                 | Status     | Verified result                                                                                                                                                                                                                |
| ------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Native database compatibility         | PASS       | Installed Node 24.22.1 / SQLite 3.53.4; migrations, STRICT tables, foreign keys and disabled extensions exercised.                                                                                                             |
| Strict TypeScript                     | PASS       | Existing frontend check plus separate strict NodeNext knowledge check; production build also executes both.                                                                                                                    |
| ESLint / formatting                   | PASS       | Existing rules retained; no disabled rules or relaxed assertions/timeouts. Final formatting and lint executed after edits.                                                                                                     |
| Existing automated tests              | PASS       | 112 retained = 28 Vitest, 7 startup and 77 contrast.                                                                                                                                                                           |
| Knowledge tests                       | PASS       | 52 native Node/SQLite tests; full automated total 164. Synthetic temporary stores only.                                                                                                                                        |
| Registry / content checks             | PASS       | 11 LICENSE_PENDING sources; 22 bilingual topics; 0 assigned reviewers; 220 matching frontend translations; exact supplication preserved.                                                                                       |
| SQLite / raw-record verification      | PASS       | Production integrity_check=ok; no foreign-key failures; zero content records, so real Quran integrity is NOT TESTED.                                                                                                           |
| Source/review/publication enforcement | PASS       | Tests reject unauthorized sources, skipped gates, false citations, stale versions, contradictory editions/licenses, unsafe data, duplicates and fixture publication; transaction rollback/idempotency exercised.               |
| Responsive browser / axe              | PASS       | All 56 homepage/assistant cases at 320/375/390/768/1024/1440/1920px across en/ar and both themes; zero detected axe violations. Enlarged text, navigation, assets/fonts, preferences and keyboard checks retained.             |
| Production build                      | PASS       | JS 379.17 kB / 120.65 kB gzip; CSS 40.18 kB / 12.00 kB gzip after restricting Tailwind discovery to src/. No knowledge/SQLite/data code in dist.                                                                               |
| Production smoke                      | PASS       | Four English/Arabic × light/dark cases.                                                                                                                                                                                        |
| File and bundle boundaries            | PASS       | Knowledge/local SQLite paths and a synthetic environment canary denied by Vite; no canary content leaked; package-lock hash unchanged; all frontend declarations/content unchanged except the Tailwind source-scope directive. |
| Source acquisition                    | BLOCKED    | One local official-source probe failed EACCES; no workaround/retry or dataset acquired. QuranEnc docs also returned 429.                                                                                                       |
| Independent npm audit                 | BLOCKED    | One registry-advisories attempt failed. docs/audits/phase-02-audit.json retains the actual error; prior founder zero-vulnerability report is historical.                                                                       |
| Real Quran/source authenticity        | NOT TESTED | No acquired official artifact, independent artifact checksum, full count/sequence comparison or real translation integrity audit.                                                                                              |
| Qualified reviews / visual acceptance | NOT TESTED | No assigned production reviewers, scholarly/editorial/publication approvals, formal founder visual approval or completed manual accessibility/native Arabic sign-off.                                                          |

FAIL: no unresolved failure in final executable checks. The font race and fixture setup failures described in this report were resolved; assertions were not removed or weakened. Automated axe does not establish complete WCAG conformance.

See PHASE_02_REPORT.md for readiness distinctions, source/dataset blockers and reproduction. Earlier validation below is preserved as historical evidence.

---

# Phase 01.3 current refinement

Local visual refinement is implemented; founder approval is pending. Current results: [Phase 01.3 design report](PHASE_01_3_DESIGN_REPORT.md). The detailed Phase 01.2 evidence below is retained as a historical record and is not the validation record for the new visual tree.

| Check                                               | Status     | Actual result                                                                                                                                                                          |
| --------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strict TypeScript, ESLint, formatting               | PASS       | Existing strict checks; no relaxed rules.                                                                                                                                              |
| Automated tests                                     | PASS       | 112 total: 28 Vitest/Testing Library, 7 startup, 77 contrast. Original tests retained; five new UI tests and 46 new contrast checks.                                                   |
| Translation and content validation                  | PASS       | 220 matching nonempty entries; 11 modules; exact bilingual supplication; required documents and logo assets.                                                                           |
| Homepage browser matrix                             | PASS       | 28 cases; all seven requested widths × two languages × two themes; zero detected axe violations.                                                                                       |
| Assistant browser matrix                            | PASS       | 28 additional cases, including expanded static states; zero detected axe violations; no editable fields or working send action.                                                        |
| Text resizing and reflow                            | PASS       | Homepage and assistant at 768px with 200% root text size in all four language/theme combinations; 320px reflow; initial tablet issue fixed. This is not a complete browser zoom audit. |
| Navigation, keyboard and preferences                | PASS       | Route/anchor resolution, section current state, skip link/main focus, menu Escape/focus return, native details Enter, mobile menu link targets, language/theme reload persistence.     |
| Production build                                    | PASS       | Vite build: 379.17 kB JS / 120.65 kB gzip; 41.68 kB CSS / 12.46 kB gzip. Existing dependency versions retained.                                                                        |
| Production smoke                                    | PASS       | Four English/Arabic × light/dark cases; local fonts, reduced motion, skip link, module navigation and homepage-only supplication placement.                                            |
| Runtime/assets/fonts/network                        | PASS       | No console/page errors, failed requests or third-party requests in the homepage/assistant browser suites. All four local font families loaded.                                         |
| Screenshots and visual inspection                   | PASS       | 15 actual PNG captures saved/reviewed: all 14 requested views plus expanded assistant states. Prior eight screenshots preserved. Internal design review only.                          |
| Local performance diagnostics                       | PASS       | Actual cold-browser-cache Chrome observations and resource sizes saved in docs/audits/phase-01.3-performance.json; no score or field-performance claim.                                |
| Independent npm audit                               | BLOCKED    | Registry advisories endpoint failed. Actual error saved in docs/audits/phase-01.3-audit.json. No new clean audit claimed.                                                              |
| Founder visual approval                             | NOT TESTED | Pending actual founder review; the design-system lock is a candidate.                                                                                                                  |
| Manual accessibility/native Arabic/physical devices | NOT TESTED | Screen readers, forced colors, full browser zoom, Firefox/WebKit and native Arabic editorial sign-off remain separate reviews.                                                         |

FAIL: no unresolved failures in the final executed checks. An initial enlarged-text overflow was corrected, and a formatting check caught the last edited test file before final formatting. No assertions or timeouts were weakened. Automated results do not certify complete WCAG 2.2 AA conformance.

---

# Phase 01.2 final validation record

2026-11-26. **PASS: Phase 01 local technical acceptance.** All critical build, type, lint, automated, browser and runtime checks pass on the upgraded tree. The founder reports a successful zero-vulnerability audit; the agent's independent registry refresh remains BLOCKED and is not represented as a clean audit. Founder visual acceptance and future scholarly review are separate gates.

PASS = executed successfully and verified. FAIL = executed but failed. BLOCKED = external limitation. NOT TESTED = not verified. REPORTED PASS identifies a founder-provided result rather than an independently executed result.

## Dependency and migration checks

package.json, package-lock.json and installed manifests agree on i18next 26.3.4, Vitest 4.1.12, ESLint 10.15.0 and @eslint/js 10.0.1. The transitive mocker is 4.1.12. No tinypool record remains in the lockfile. Both direct range maps match the lockfile root. `npm.cmd ls --depth=0` and `npm.cmd ls --all --json` exit successfully; recursive inspection found no dependency problems. Node is 24.22.1, npm 11.19.1, Vite 7.3.8, TypeScript 5.9.3 and react-i18next 16.6.6. No dependency installation or additional version upgrade was performed by the agent.

## Executed post-upgrade checks

| Check / command                                              | Status            | Result                                                                                                                                                                      |
| ------------------------------------------------------------ | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run typecheck`                                      | PASS              | Full strict TypeScript, no errors.                                                                                                                                          |
| `npm.cmd run lint`                                           | PASS              | ESLint 10.15.0 with native flat defineConfig, TypeScript, Hooks and Refresh plugins; no errors/warnings, no rules disabled.                                                 |
| `npm.cmd run format:check`                                   | PASS              | Final Prettier check after formatting the updated documentation, audit artifact and promoted production test.                                                               |
| `npm.cmd test`                                               | PASS on final run | 23 Vitest/Testing Library tests + 7 startup tests + 31 contrast tests = 61. Original assertions, timeouts and strictness retained.                                          |
| `npm.cmd run check:content`                                  | PASS              | 188 matching nonempty translation entries, eleven modules, exact bilingual personal supplication, required documents and logo assets.                                       |
| `npm.cmd run build`                                          | PASS              | Vite 7.3.8, 1,639 modules, JS 367.31 kB / 117.29 kB gzip; CSS 40.27 kB / 12.14 kB gzip.                                                                                     |
| `npm.cmd run test:browser` with FALAH_BROWSER_CHANNEL=chrome | PASS              | All 28 requested viewport/language/theme combinations; every axe scan has zero violations. Updated eight actual screenshots.                                                |
| `npm.cmd run preview -- --port 4173 --strictPort`            | PASS              | Built application served locally for smoke testing; temporary owned preview stopped afterward.                                                                              |
| `npm.cmd run test:production`                                | PASS              | All four English/Arabic × light/dark production checks. The previously local-only smoke script is now preserved under tests/production-smoke.mjs with unchanged assertions. |
| esbuild transform and native hash                            | PASS              | esbuild 0.28.2 transforms TypeScript; Windows native binary SHA-256 matches package manifest. No install-script approval executed.                                          |
| Font and icon notices                                        | PASS              | Four font notices and Lucide notice exactly match installed licenses with the copy script's package prefix; local assets remain intact.                                     |
| Development URL and route rendering                          | PASS              | Existing server at http://127.0.0.1:5173/ returns 200 and renders correctly in Chrome; preserved.                                                                           |
| Independent `npm audit --json`                               | BLOCKED           | Registry bulk-advisories request failed; raw error retained in docs/audits/phase-01-audit.json.                                                                             |
| Founder `npm.cmd audit`                                      | REPORTED PASS     | Founder reports “found 0 vulnerabilities” after installing the verified versions. Provenance in docs/audits/phase-01-provenance.json.                                       |

The first test run, executed concurrently with build/browser work, recorded one 5,000ms timeout in the homepage rendering test (5,756ms). The unchanged full suite was rerun after the other CPU-intensive checks finished and passed all 61 tests. No timeout was raised, assertion removed or application behavior changed. This is recorded as a transient resource-contention failure, not hidden. The first format check also caught the freshly serialized audit JSON; final formatting/check passed.

## Browser and production scope

Widths: 320, 375, 390, 768, 1024, 1440 and 1920px, in English light/dark and Arabic light/dark. Chrome via Playwright, with reduced motion. Verified html lang/dir, OS/browser defaults, stored selection/reload persistence, no horizontal overflow, all four loaded local font families, all homepage-linked routes and anchors, localized not-found page, menu opening/Escape/focus return and the future-only assistant. No console/page errors, failed requests/assets/fonts or third-party requests were recorded. Axe tags: WCAG 2 A/AA, 2.1 AA and 2.2 AA.

The four production smoke cases verify root and module navigation, lang/dir/theme, computed English and Arabic fonts, reduced motion, keyboard skip link and main focus, homepage-only supplication immediately before the footer, and absence of runtime/asset errors. Evidence: test-results/browser-report.json and test-results/production-smoke.json (ignored runtime artifacts).

Eight full-page screenshots were recaptured after the upgrades under docs/screenshots/phase-01/, at 1440px desktop and 390px mobile. English and Arabic compositions, both themes, all homepage sections and footer were visually reviewed; no regression requiring application changes was found. Founder visual approval is still pending.

## Security checks and limits

Scoped source/public checks found no private-key/API-key patterns, embedded credentials, remote runtime scripts, unsafe HTML injection, eval/new Function use, unsafe external anchors or tracking implementation. Only .env.example exists; local storage remains limited to language/theme. The real browser matrix reported zero third-party requests. This is a scoped review, not a penetration test or security guarantee. A zero-vulnerability audit does not prove complete application security.

The previously identified package issues are addressed in the installed tree: i18next and mocker are at the reviewed patched versions, and tinypool is absent. The independent audit remains a provenance limitation under the user's explicit allowance for blocked registry access; no new known unresolved advisory is claimed. Future dependency advisories still require maintenance.

## Reproduce

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd test
npm.cmd run check:content
npm.cmd run build
```

Use the existing dev server or `npm.cmd run dev`. In a second terminal:

```powershell
$env:FALAH_BROWSER_CHANNEL = 'chrome'
npm.cmd run test:browser
```

For the production smoke test, run `npm.cmd run preview -- --port 4173 --strictPort`, then `npm.cmd run test:production` in another terminal. It uses the already installed Chrome. No browser download or esbuild approval is needed here. Test watch mode is an interactive alternative to the executed run mode, not a separate acceptance gate.

## Remaining limitations

NOT TESTED: Firefox/WebKit, physical mobile devices, full zoom/forced-colors matrix, manual screen-reader user review and native Arabic editorial approval. Automated axe results do not certify full WCAG conformance. Founder visual acceptance, final project license/trademark decisions, future hosting security/privacy/SEO and qualified scholarly review of future religious material remain separate. No Phase 02 feature, public deployment, GitHub push or purchase occurred.

## Phase 02.1 — executed 2026-11-26

| Check                                                     | Status     | Actual result                                                                                                                                                                 |
| --------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strict TypeScript                                         | PASS       | `npm.cmd run typecheck`; also included in production build                                                                                                                    |
| ESLint                                                    | PASS       | `npm.cmd run lint`                                                                                                                                                            |
| Automated tests                                           | PASS       | 172 total: 28 frontend Vitest + 7 startup + 77 contrast + 60 knowledge; zero failures/skips                                                                                   |
| Knowledge coverage                                        | PASS       | Eight new synthetic acquisition/notes/dossier tests; existing authorization, citations, canonical preservation, reference alignment, idempotency and rollback checks retained |
| Translation/content validation                            | PASS       | 220 matching entries; exact supplication; existing content requirements                                                                                                       |
| Production build                                          | PASS       | JS 379.17 kB / 120.65 gzip; CSS 40.18 kB / 12.00 gzip; unchanged frontend output                                                                                              |
| Production smoke                                          | PASS       | Four en/ar × light/dark cases; `test-results/production-smoke.json`                                                                                                           |
| Frontend isolation                                        | PASS       | Four sensitive requests return 403; no corpus/backend in dist; frontend and dependency lock preserved; `docs/audits/phase-02-boundaries.json` rerun                           |
| SQLite                                                    | PASS       | Additive migration 003 applied; integrity_check ok, no foreign-key errors; zero real records                                                                                  |
| PowerShell scripts                                        | PASS       | Syntax parsed; no execution-policy changes or network execution                                                                                                               |
| Formatting                                                | PASS       | Full `npm.cmd run format:check` after final documentation                                                                                                                     |
| Direct official dataset acquisition                       | BLOCKED    | EACCES; stopped after first denied local request; `knowledge/reports/phase-02.1-network.json`                                                                                 |
| Real Quran integrity / Basmala / original notice          | NOT TESTED | No real Arabic source file; synthetic 114/6236 structures are not religious content                                                                                           |
| Real Rowwad identity/version/table layout/verse alignment | NOT TESTED | No current official metadata/export locally; no PDF extraction                                                                                                                |
| Founder acquisition helper end-to-end                     | NOT TESTED | Real upstream files/network unavailable; only syntax/local core tests verified                                                                                                |
| Fresh npm audit                                           | BLOCKED    | Known network/registry restriction; not repeatedly attempted; earlier founder audit is historical                                                                             |
| New responsive/axe matrix                                 | NOT TESTED | No frontend change; Phase 02's 56 successful cases/zero axe findings remain historical; fresh smoke and boundary checks passed                                                |
| Scholarly review / public publication / AI retrieval      | BLOCKED    | No assigned qualified reviewers, exact-artifact approvals or machine-use clearance                                                                                            |

Current evidence and precise founder actions: [Phase 02.1 acquisition report](PHASE_02_1_ACQUISITION_REPORT.md). No formal visual approval or completed manual accessibility review is recorded. No Phase 03 work started.

## Phase 02.2 — executed 2026-11-26

Current detailed evidence: [real Quran integration report](PHASE_02_2_QURAN_INTEGRATION_REPORT.md), `knowledge/manifests/phase-02.2-quran-preparation.json`, `knowledge/reports/phase-02.2-quran-validation.json` and `phase-02.2-isolation.json`.

| Check                                          | Status     | Actual result                                                                                                                                                                      |
| ---------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Four acquired originals                        | PASS       | Recomputed hashes/sizes match founder values; no repeated acquisition or modifications                                                                                             |
| Arabic Quran                                   | PASS       | Actual 114/6236 source sequence/counts/UTF-8/diacritics/exact field preservation; metadata profile independently reproduced                                                        |
| Basmala convention                             | PASS       | 111 exact openings + source-documented shadda variants at 95/97; no opening at 9; no canonical edits                                                                               |
| Exact original notice                          | PASS       | All 28 lines inspected/preserved; legal notice acceptance remains pending                                                                                                          |
| Rowwad actual schema/identity/alignment        | PASS       | Official-list key english_rwwad/version 1.0.21; five-column SQLite; 6236 aligned records, zero missing/duplicate/empty translations                                                |
| Exact notes/markers                            | PASS       | 2216 nonempty/4020 empty note fields; 2640 paired numeric markers, zero mismatches                                                                                                 |
| Citation integrity                             | PASS       | 18,822 prepared citations resolve; forged locator/source targets rejected                                                                                                          |
| Strict TypeScript                              | PASS       | Standalone typecheck and final production build's strict frontend/knowledge checks                                                                                                 |
| ESLint / formatting                            | PASS       | Rules unchanged; deterministic runtime artifacts and original files excluded from formatting                                                                                       |
| Automated tests                                | PASS       | 189 total executed across retained frontend tests and final knowledge run: 28 Vitest, 7 startup, 77 contrast, 66 synthetic knowledge, 11 genuine-file knowledge. No failures/skips |
| Synthetic transaction/security tests           | PASS       | Unauthorized sources, canonical immutability, exact footnotes, idempotency, late rollback, original dependencies, malicious provider views/schema, XML/JSON/path defenses          |
| Content/translation checks                     | PASS       | 220 matching entries and existing static requirements                                                                                                                              |
| Production build                               | PASS       | Unchanged JS 379.17 kB/120.65 gzip; CSS 40.18 kB/12.00 gzip                                                                                                                        |
| Production smoke                               | PASS       | Four en/ar × light/dark cases; no runtime/font/asset failures                                                                                                                      |
| Frontend isolation                             | PASS       | Nine sensitive acquired/derived/notice/local paths return 403; no corpus/SQLite/backend in dist; 21 frontend files and lockfile match preserved baseline                           |
| SQLite                                         | PASS       | Original Rowwad read-only integrity ok; default target store integrity ok/foreign-key errors zero/content zero                                                                     |
| Real persistent import                         | BLOCKED    | No artifact-bound reviewer decisions or confirmed Rowwad publisher; zero persistent religious rows                                                                                 |
| Real successful-import idempotency/rollback    | NOT TESTED | No authorization to run real import; synthetic tests execute those paths                                                                                                           |
| Scholarly/public/AI eligibility                | BLOCKED    | No qualified assignments/publication approvals/explicit machine-use clearance; zero eligible records                                                                               |
| Fresh audit                                    | BLOCKED    | One no-retry npm audit request failed; `docs/audits/phase-02.2-audit.json` retains endpoint error                                                                                  |
| Fresh responsive/axe matrix                    | NOT TESTED | Frontend unchanged; historical Phase 02 results remain historical, with fresh production smoke/isolation checks above                                                              |
| Manual accessibility / founder visual approval | NOT TESTED | Not fabricated or recorded as complete                                                                                                                                             |

The initial missing profile-evidence rejection and metadata regex lint errors were corrected without removing checks. PowerShell execution policy blocked that script entry point; the existing Node preflight and independent XML verification passed without weakening policy. Current source/review proposal uses the same architecture and no genuine content is inserted through synthetic approvals. No Phase 03, public Quran UI, search, live AI, embeddings, RAG, deployment, push or purchase occurred.

## Phase 02.3 — executed 2026-11-26

| Check                                        | Status     | Actual result                                                                                                                             |
| -------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Existing automated tests                     | PASS       | All 189 retained, including genuine source-file tests; assertions preserved                                                               |
| New local-governance tests                   | PASS       | Nine tests: eight self-contained synthetic isolation/transaction cases and one genuine source-policy case; total 198, zero failures/skips |
| Strict TypeScript                            | PASS       | Standalone typecheck and final production build                                                                                           |
| ESLint / formatting                          | PASS       | Existing strict rules retained; original/raw and deterministic generated artifacts remain excluded from formatting                        |
| Content checks                               | PASS       | 220 matching translation entries and existing static requirements                                                                         |
| Production build                             | PASS       | Unchanged JS 379.17 kB/120.65 gzip and CSS 40.18 kB/12.00 gzip                                                                            |
| Production smoke                             | PASS       | Four English/Arabic × light/dark cases with the new server boundary                                                                       |
| Private path isolation                       | PASS       | 15 sensitive/encoded/case-varied paths each on dev 5177 and preview 4173 return 403; no corpus/backend in dist                            |
| Production SQLite                            | PASS       | Migration 004 applied, integrity_check ok, zero foreign-key errors, zero religious/public/retrieval rows                                  |
| Local source policy                          | PASS       | Exact Tanzil copy supported with retained conditions and explicit owner decision; Rowwad independently blocked by unresolved conditions   |
| Explicit founder authorization               | BLOCKED    | Specific Tanzil confirmation requested; no response/decision has been inferred or signed                                                  |
| Real private import / idempotency / rollback | NOT TESTED | Pending that decision; all actual newly imported local counts remain zero; synthetic transaction paths pass                               |
| Scholarly / public / AI eligibility          | BLOCKED    | No qualified approval claimed; local classification cannot promote or export                                                              |
| Fresh npm audit                              | BLOCKED    | Known registry unavailability from Phase 02.2; not retried; no fresh zero-vulnerability result                                            |
| Full responsive/axe and manual accessibility | NOT TESTED | No frontend redesign; historical matrix remains historical, fresh production smoke passes; no conformance/visual approval invented        |

The new isolation test exposed a nonexistent private path returning the SPA homepage. An explicit dev/preview middleware guard now denies private paths regardless of file existence, retaining the original filesystem deny rules. A fresh dev server was used to validate the current configuration. Initial new-fixture cleanup ordering on Windows and an unused import were corrected without reducing checks. No unresolved executed FAIL remains. Current report: PHASE_02_3_GOVERNANCE_RESOLUTION_REPORT.md; decision scope: LOCAL_DEVELOPMENT_POLICY.md. Phase 03 has not started.

## Phase 02.4 — executed 2026-11-27

| Check                                            | Status     | Actual result                                                                                                                                    |
| ------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Existing 198 automated tests                     | PASS       | All retained; no assertions/timeouts weakened                                                                                                    |
| New Hadith foundation tests                      | PASS       | 17 additional synthetic/candidate tests; no genuine-HadeethEnc success claimed                                                                   |
| Full automated total                             | PASS       | 215 = 28 Vitest + 7 startup + 77 contrast + 103 knowledge; zero failures/skips                                                                   |
| Strict TypeScript / ESLint / formatting          | PASS       | Current strict checks; original files and deterministic generated artifacts remain protected from formatting                                     |
| Production build                                 | PASS       | JS 379.17 kB/120.65 gzip; CSS 40.18 kB/12.00 gzip; frontend source unchanged                                                                     |
| Production smoke                                 | PASS       | Four English/Arabic × light/dark cases; full existing error assertions retained                                                                  |
| Private path isolation                           | PASS       | 18 sensitive/encoded/case-varied paths on both dev and preview return 403; knowledge code/data absent from dist                                  |
| Content checks                                   | PASS       | 220 matching entries; exact supplication and existing content requirements preserved                                                             |
| Existing Quran DB preservation                   | PASS       | Before/after bytes, SHA-256 and mtime identical; never opened for SQL or migrated. Founder-confirmed 6350 local records preserved                |
| Default production DB integrity                  | PASS       | integrity_check ok, no foreign-key errors, zero religious/public/AI records; distinct from untouched Quran local DB                              |
| Hadith nullable-reference migration              | PASS       | Synthetic pre-005 legacy Hadith rows/gradings/payload hashes preserved; immutability reinstated                                                  |
| Synthetic exact fields/alignment/citations       | PASS       | Separate locales, null unknowns, explanations/benefits, provider IDs/URLs, explicit component citations, source categories and grade differences |
| Synthetic idempotency / late rollback            | PASS       | Original/category/link/import records roll back transactionally; reimport idempotent; local/public/AI exclusions hold                            |
| HadeethEnc official investigation                | PASS       | Official homepage/terms/about/developer link and linked downloads inspected; no guessed endpoints or scraper                                     |
| Exact artifact permissions / acquisition         | BLOCKED    | Official ar/en SQLite links returned 429; versions/publisher/notices/content scope remain unresolved                                             |
| Genuine Hadith format/adapter/coverage/integrity | NOT TESTED | No real original files; source-independent contract and generic metadata inspector only                                                          |
| Real persistent Hadith import                    | BLOCKED    | Zero acquired/imported Hadith records; no source-specific owner decision or scholarly approval fabricated                                        |
| Public and AI Hadith eligibility                 | BLOCKED    | No eligible real records; appropriate classification + genuine reviews/permissions still mandatory                                               |
| Fresh npm audit                                  | BLOCKED    | One no-retry request failed at registry endpoint; docs/audits/phase-02.4-audit.json retains actual error; no zero-vulnerability claim            |
| Manual accessibility / founder visual approval   | NOT TESTED | Not claimed or changed in this data phase                                                                                                        |

Resolved development issues: the new bilingual fixture initially retained its old primary citation; it now builds exact fixture citations. Category definitions were initially inserted per record and now insert once per import, preserving uniqueness assertions. Production smoke exposed an async favicon request aborted by navigation; the test now waits for network idle before navigation/assertion while still failing on every request/console/runtime error. No failure was hidden or assertion removed.

Current report: PHASE_02_4_HADITH_KNOWLEDGE_REPORT.md. No existing Quran data was modified, no Rowwad inquiry duplicated/imported, no Phase 03/Tafsir/live AI/embeddings/training/deployment/push/purchase occurred.
