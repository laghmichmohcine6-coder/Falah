## Phase 02 local knowledge toolchain

The frontend remains unchanged; the prior frontend-only statement describes the browser application. A separate offline Node 24/SQLite CLI now provides source registry, versioned data, citations, integrity checks, explicit review workflow and gated local exports. It is not an HTTP backend. No knowledge code/data is imported into src/ or dist; Vite denies knowledge/** and .local/** while retaining its original sensitive-file deny patterns. Read KNOWLEDGE_ARCHITECTURE.md for storage/generation/recovery boundaries. TypeScript checks cover both frontend and the separate NodeNext tsconfig.knowledge.json. No dependency version, installation script, theme, route or homepage design changed.

---

# Architecture

## Decisions

React, strict TypeScript, Vite, Tailwind CSS, React Router, Lucide, i18next/react-i18next, Vitest, Testing Library, ESLint, and Prettier. Frontend only. No server runtime, secrets, external APIs, identity provider, or database. Dependencies are free; package-lock.json records the installed graph when installation succeeds.

Route and document lifecycle live in `src/app`. Layout components provide global navigation. UI components own the symbol, art, and language selector. Pages compose the experience. `src/features/modules.ts` defines all eleven planned module IDs, icons, and journey entry points. No future domain behavior is simulated. Introduce domain folders with real reviewed implementation later.

## Routing

`/` is the complete landing page. The eleven module slugs are served by a single typed registry and shared preview template. `/about`, `/principles`, `/privacy`, `/accessibility`, and `/contact` are informational pages. Unknown routes render the localized 404. Hashes link to real sections. Client navigation scrolls to its destination and focuses main content so assistive technology can discover the new page. A future host must rewrite application paths; error HTTP status requires host-side routing.

## Localization

Only `en` and `ar` are enabled. Startup reads the valid explicit local preference, then the browser language (Arabic prefix), otherwise English. Unsupported stored values are ignored. i18next updates document language/direction and persists explicit changes. Each locale holds all UI prose, labels, metadata, and structured lists. Components contain keys rather than localized copy. The intentionally bilingual brand is the exception.

Layout uses CSS logical spacing/borders, natural document reading order, and Arabic-specific font sizing and line heights. Direction-sensitive arrows are avoided. Decorative artwork is not a statement about the unseen and is hidden from assistive technology. Module slugs are shared stable identifiers, not translated prose.

## Theme

An early same-origin external script applies stored theme or system preference before CSS is loaded. CSS variables define semantic surfaces, text, actions, borders, and focus. React owns changes after mount. A system preference listener follows OS changes until there is a valid explicit selection. Only language and theme are persisted; blocked storage gracefully falls back to the current session. Nothing tracks selected journeys.

## Performance

Inline original vectors avoid image network requests, raster weight, and layout shifts. Fontsource assets are self-hosted through the build with swap behavior; verified variable-font root CSS exports define Unicode-ranged local files; the browser loads matching scripts, while IBM Plex uses explicit 400/500 Arabic files. The same font licenses must accompany distributions. No animation dependency is required. Content is finite. Browser QA records network requests and overflow; source quality alone is not a measured performance score. Prerendering, deployment compression, cache headers, and field Core Web Vitals await a real host.

## Maintenance

Keep UI content and domain data separate. Never add religious text directly into arbitrary component strings. Require qualified review and immutable provenance before any domain feature. Make changes through a small reviewable diff; rerun relevant unit, accessibility, language, and browser checks. Keep dependency updates deliberate, run an advisory audit when network permits, and review licenses of every newly introduced asset.

## Phase 01.3 visual foundations

`docs/DESIGN_SYSTEM.md` is the proposed visual source of truth, pending founder approval. The existing React/TypeScript/Vite/Tailwind/router architecture and dependency versions remain. No backend or service was introduced. `components/ui/LearningCards.tsx` provides typed pathway/module cards; `Foundations.tsx` provides status, breadcrumb and notice. `components/assistant/AssistantPreview.tsx` provides the shared homepage/dedicated-page assistant composition, message variants, empty source reference, welcome state, suggestions, disabled composer and static future-state samples. These components have no AI/request/submission handlers.

The registry now includes three editorial learning groups covering all eleven modules exactly once. The existing `/knowledge-assistant` route still runs through ModulePage and retains its source/review gates and planned capabilities. All routes and homepage anchors are preserved. Header active state distinguishes home from selected homepage sections. All localized prose remains in the two locale files. The exact Arabic supplication now follows the founder's Phase 01.3 punctuation/vocalization; the English translation is unchanged.

Vite ignores `.local`, test-results and screenshot artifacts while watching, avoiding a Windows EBUSY encountered when inspection backups were created. This does not change build/security settings. The fresh verified development server uses port 5175 because 5173 was occupied by a stale earlier instance. Browser test base URL is configurable; `npm run test:design` defaults to 5175. The existing homepage browser test retains its default 5173 unless FALAH_TEST_URL is set. Screenshot output now targets phase-01.3; Phase 01 evidence remains preserved.

Future message collection, real citations, live states, retrieval, Quran/Hadith rendering and all Phase 02 features remain unimplemented. Required behavior for deferred widgets is documented rather than abstracted prematurely.

## Phase 02.2 internal corpus preparation

Knowledge infrastructure remains outside frontend/public routes. Core actual-schema Rowwad read-only adapter and independently verified Tanzil metadata prepare existing JSON/pipe ingestion formats; originals are unchanged. Local registry-generation selection supports a review proposal with no automatic decisions. Original file dependencies are checksummed/archived and translation source locators/notes remain separate. No persistent real import, public Quran module, backend search or AI service has been implemented. Details: KNOWLEDGE_ARCHITECTURE.md and PHASE_02_2_QURAN_INTEGRATION_REPORT.md.
