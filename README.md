# FALAH · فلاح

Current Phase 02.4: Hadith technical foundations are implemented; official-file acquisition and genuine integration remain pending. Existing Quran data is preserved. See [the current report](docs/PHASE_02_4_HADITH_KNOWLEDGE_REPORT.md).

Beneficial knowledge. Meaningful action. Lasting impact.

علم نافع وعمل صالح وأثر يبقى.

FALAH is a free, independent Islamic educational and human-benefit project. This foundation release welcomes people of every background. It is not a commercial product, a religious authority, or a claim of legally registered charitable status. Acceptance and reward belong to Allah alone.

## Phase 02 local knowledge infrastructure

Implemented separately from the unchanged frontend: native Node/SQLite storage, eleven pending source dossiers, 22 bilingual topics, strict schemas, immutable exact-text records, citation validation, transactional/idempotent imports and explicit review/publication gates. **No real dataset or religious lesson is imported or approved.** No live AI, full search engine, accounts or external service.

Use tested Node 24.22.1 for the knowledge CLI:

```powershell
npm.cmd run knowledge -- validate-registry
npm.cmd run knowledge -- init
npm.cmd run knowledge -- verify-store
npm.cmd run test:knowledge
```

See [Phase 02 report](docs/PHASE_02_REPORT.md), [knowledge architecture](docs/KNOWLEDGE_ARCHITECTURE.md), [source permissions](docs/SOURCE_LICENSES.md), [acquisition/import instructions](docs/DATA_INGESTION.md) and [review workflow](docs/CONTENT_REVIEW_WORKFLOW.md). Current local frontend: http://127.0.0.1:5176/ . The founder authorized Phase 02; formal visual approval and manual accessibility review remain pending. No public deployment, GitHub push, purchase or Phase 03 work occurred.

PASS: 164 automated tests (112 retained + 52 knowledge), strict TypeScript/ESLint/formatting, production build, 56 responsive browser/axe cases with zero detected violations and four production smoke cases. BLOCKED: real dataset acquisition/selected-edition permissions and independent npm audit. NOT TESTED: actual corpus authenticity, qualified review and manual accessibility/visual acceptance. All production content counts remain zero.

## Historical Phase 01.3 premium refinement

Implemented locally: refined Celestial Blue identity and doorway illustration, comfortable bilingual typography, modular visitor cards, grouped learning directory and a clearly nonfunctional Knowledge Assistant visual foundation. The proposed design-system lock awaits founder approval. See [design report](docs/PHASE_01_3_DESIGN_REPORT.md), [design system](docs/DESIGN_SYSTEM.md), [current validation](docs/VALIDATION.md) and [screenshots](docs/screenshots/phase-01.3/README.md).

Actual running local URL: http://127.0.0.1:5175/ ; assistant preview: http://127.0.0.1:5175/knowledge-assistant . Start this port with `npm run dev -- --port 5175 --strictPort`. Set `FALAH_TEST_URL=http://127.0.0.1:5175` for the homepage browser suite; `npm run test:design` uses it by default. Phase 02, public deployment and GitHub pushes remain outside this phase.

PASS: strict TypeScript, ESLint, formatting, 112 automated tests, 220 matching translation entries, production build, 56 responsive browser/axe cases with zero detected violations, and four production smoke cases. Fifteen real screenshots were captured and reviewed. BLOCKED: independent npm audit refresh (registry endpoint). NOT TESTED: founder approval and the remaining manual accessibility/native Arabic/device reviews. Full WCAG conformance is not claimed.

## Historical Phase 01.2 technical acceptance

Phase 01.2 post-upgrade local technical validation passed on 2026-11-26: strict TypeScript, ESLint 10, formatting, all 61 tests, content/translation checks, production build, all 28 browser/axe combinations and four production smoke checks. Verified versions: i18next 26.3.4, Vitest 4.1.12, ESLint 10.15.0 and @eslint/js 10.0.1, with consistent lockfile and no invalid peers. No application-code regression or new product feature was introduced.

The founder reports npm audit found **0 vulnerabilities** after the upgrades. The agent's independent registry refresh is **BLOCKED**; it is documented separately and no independent clean audit is claimed. A clean audit is not a guarantee of complete security. Founder visual acceptance, manual accessibility/native Arabic review and scholarly review of future religious content remain separate gates. See [delivery report](docs/PHASE_01_REPORT.md), [validation record](docs/VALIDATION.md), [dependency review](docs/DEPENDENCY_REVIEW.md) and [eight updated screenshots](docs/screenshots/phase-01/README.md).

The existing local development server was verified at `http://127.0.0.1:5173/`. Nothing is publicly deployed and Phase 02 has not started.

## Local development

Use Node.js 22.13+ (Node 24 LTS recommended) and npm. No credentials, API accounts, paid services, or environment variables are required.

```sh
npm install
npm run dev
```

The local address is printed by Vite, normally `http://127.0.0.1:5173`. Use `npm ci` for reproducible installation after the lockfile exists. Network access is needed only to obtain missing development packages, never to use the finished site.

```sh
npm run typecheck
npm run check:content
npm run test:startup
npm run test:contrast
npm run lint
npm test
npm run build
npm run format:check
npm run test:browser
```

Use installed Chrome without downloading a browser by setting `$env:FALAH_BROWSER_CHANNEL = 'chrome'` in PowerShell before `npm.cmd run test:browser`. Leave this variable unset to use the Playwright-bundled Chromium browser.

Browser tests expect the dev server at `http://127.0.0.1:5173` and a locally installed Playwright Chromium browser (`npx playwright install chromium` if required). They run seven widths in both languages and themes, save screenshots, inspect page errors, validate local links, and run axe checks. For production smoke checks, start `npm.cmd run preview -- --port 4173 --strictPort`, then run `npm.cmd run test:production` in another terminal. This preserved four-case test uses the installed Chrome. Browser installation is free. Verification outcomes belong in [VALIDATION.md](docs/VALIDATION.md); the presence of a test is not proof that it passed.

## This release

- Original vector identity and architectural illustration, Celestial Blue semantic tokens, local fonts, and editorial responsive layouts.
- Complete English and Arabic interface; direction, page metadata, and preferences update together.
- Light/dark themes, OS defaults, resilient optional local storage, and early preference initialization.
- All homepage sections, eleven clearly labeled future module pages, five informational pages, and a not-found page.
- No browser-facing backend/accounts, live AI, religious datasets, worship tracking, social networking, payments, donations, ads, analytics or contact form. Phase 02 adds a separate empty local knowledge SQLite store.

The assistant is a visual concept only. There is no operational question interface. All religious education modules require source, licensing, and scholarly review before release. Contact is explicitly planned.

## Source map

```text
public/                 original SVG identity and early preferences
scripts/                reproducible brand asset generation
src/app/                routing, metadata, route focus
src/components/layout/  header and footer
src/components/ui/      brand, illustration, language selection
src/features/           typed future module registry
src/hooks/              theme preference lifecycle
src/i18n/locales/en/    English content
src/i18n/locales/ar/    Arabic content
src/pages/              home, module previews, information, 404
src/styles/             semantic design tokens and responsive styling
src/utils/              resilient preferences
tests/                  unit, interaction, browser, accessibility checks
docs/                   governance, architecture, design, review plans
```

Module folders will be introduced when those domains have implementations; empty feature shells would add no useful separation today. Tailwind is integrated through Vite. Purpose-built CSS owns the editorial layout and semantic theme system. Motion is intentionally omitted: CSS transitions and reduced-motion support satisfy this phase without an animation runtime.

## Handover and hosting

Read [PROJECT_VISION](docs/PROJECT_VISION.md), [ARCHITECTURE](docs/ARCHITECTURE.md), [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md), [CONTENT_POLICY](docs/CONTENT_POLICY.md), [ACCESSIBILITY](docs/ACCESSIBILITY.md), and [SUSTAINABILITY](docs/SUSTAINABILITY.md). Before religious content or AI work, read [KNOWLEDGE_BASE_PLAN](docs/KNOWLEDGE_BASE_PLAN.md) and [AI_SAFETY_POLICY](docs/AI_SAFETY_POLICY.md).

Nothing is deployed. For a future static host, serve `dist/`, rewrite non-asset application routes to `index.html`, and review the proposed headers in `docs/SECURITY.md`. Canonical URLs, a sitemap, social image URLs, and hosting policy require an actual founder-approved public origin. SPA metadata updates work in the browser; full static prerendering is a future SEO task. A fallback HTML document cannot provide a genuine HTTP 404 without hosting support.

No final open-source license has been selected. Founder approval is required before licensing the original project. Third-party fonts and libraries retain their own licenses; see [ASSET_LICENSES](docs/ASSET_LICENSES.md).

## Phase 02.1 acquisition

Official-source investigation and local preflight are implemented; **no genuine religious corpus has been acquired/imported** because agent network acquisition is blocked. See [exact founder download steps and current blockers](docs/PHASE_02_1_ACQUISITION_REPORT.md). The existing database, review gates and frontend identity remain preserved. No publication, scholarly approval or AI readiness is implied.

## Phase 02.2 — real corpus technically verified, import gated

Four founder-acquired originals match their hashes. Technical validation confirms 114 surahs/6,236 unchanged Arabic ayahs and 6,236 exactly preserved Rowwad English translations with aligned notes/references. The actual-schema adapter and import proposal are ready. **Persistent religious records remain zero** pending genuine artifact-bound reviewer decisions and missing publisher/attribution confirmation. No public Quran UI, search or live AI was added. See [current report and approval/import commands](docs/PHASE_02_2_QURAN_INTEGRATION_REPORT.md). Do not repeat acquisition.

```powershell
npm.cmd run knowledge -- quran-check
npm.cmd run test:knowledge:real
npm.cmd run knowledge -- status
```

## Phase 02.3 — private development governance

An isolated LOCAL_DEVELOPMENT workflow now separates founder technical custody from reviewed/public/AI knowledge. The [scoped Tanzil decision](docs/LOCAL_DEVELOPMENT_POLICY.md) requires actual founder confirmation; no professional qualifications or source approvals are invented. Rowwad's publisher/private-processing clarification remains separate, with an [unsent inquiry](docs/QURANENC_ATTRIBUTION_INQUIRY.md). No reacquisition or Phase 03 implementation. [Current report](docs/PHASE_02_3_GOVERNANCE_RESOLUTION_REPORT.md).

## Phase 02.4 Hadith foundation

The existing architecture now supports separate source-bound Arabic/English Hadith records, exact explanations/benefits, null unknown references, preserved source grades/categories and component-specific citations. All real/public/AI safeguards remain. Official HadeethEnc downloads returned 429; actual Hadith files, versions, coverage and adapter verification remain unavailable. Quran's existing local database is preserved unchanged, and Rowwad remains pending the founder's inquiry. See [Hadith report and minimal download steps](docs/PHASE_02_4_HADITH_KNOWLEDGE_REPORT.md). No acquisition or authorization is repeated for Quran.

## Phase 02.4.1 — actual HadeethEnc verification

Hadith inspection now accepts the original ZIP plus matching extracted SQLite in each language directory. Use npm.cmd run knowledge -- hadith-inspect; no repeat acquisition is needed. Real files contain 3,582 Arabic records and 2,328 English translations; two alignment discrepancies are preserved for review. Inspection/mapping does not import, publish or authorize AI use. See [the verification report](docs/PHASE_02_4_1_HADITH_DATASET_VERIFICATION_REPORT.md).
