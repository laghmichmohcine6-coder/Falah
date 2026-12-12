# FALAH design system · Phase 01.3

Status: implementation candidate for founder approval. This document governs future visual work after actual founder approval; approval has not been received. Preserve the Celestial Blue identity and the project's free, welcoming, educational purpose. No future page may introduce an unrelated visual identity.

## Color system

Permanent identity: Midnight Blue `#0B1324`, Deep Navy `#172640`, Celestial Blue `#668DB8`, Soft Gold `#D5BD91`, Warm Ivory `#F7F5EF`. Raw identity blue and gold are decorative colors, not automatically accessible text colors. Use semantic foreground/background pairs. The journey tokens form a fixed navy region in both themes; the hero is a fixed symbolic illustration, not a semantic text surface.

| Token                | Light     | Dark      |
| -------------------- | --------- | --------- |
| `--bg`               | `#f7f5ef` | `#0b1324` |
| `--bg-secondary`     | `#efede6` | `#111d31` |
| `--surface`          | `#ffffff` | `#172640` |
| `--elevated`         | `#ffffff` | `#1d2e48` |
| `--text`             | `#172640` | `#f7f5ef` |
| `--secondary-text`   | `#394d68` | `#c5d1e1` |
| `--muted`            | `#526176` | `#a5b4ca` |
| `--action`           | `#172640` | `#d5bd91` |
| `--on-action`        | `#f7f5ef` | `#0b1324` |
| `--action-hover`     | `#294363` | `#e4cfaa` |
| `--secondary-action` | `#172640` | `#f7f5ef` |
| `--hover`            | `#e8edf2` | `#20334e` |
| `--accent`           | `#456d99` | `#a6c0dd` |
| `--blue`             | `#668db8` | `#668db8` |
| `--gold`             | `#b39a70` | `#d5bd91` |
| `--border`           | `#d8dce1` | `#2a3a54` |
| `--border-control`   | `#718096` | `#8295b0` |
| `--focus`            | `#285f9b` | `#d5bd91` |
| `--success`          | `#365f60` | `#a4c9c4` |
| `--warning`          | `#73521f` | `#d5bd91` |
| `--error`            | `#9a3b40` | `#f0a9ab` |
| `--disabled-bg`      | `#e8e9eb` | `#23324a` |
| `--disabled-text`    | `#526176` | `#a5b4ca` |
| `--journey-bg`       | `#172640` | `#172640` |
| `--journey-text`     | `#f7f5ef` | `#f7f5ef` |
| `--journey-muted`    | `#b8c7d9` | `#b8c7d9` |
| `--journey-gold`     | `#d5bd91` | `#d5bd91` |

`bg` is the page, `bg-secondary` separates editorial areas, `surface` holds cards, and `elevated` supports future overlays. `text` is the primary foreground, `secondary-text` carries message/card content, and `muted` carries supporting prose. `action`/`on-action` must stay paired, including `action-hover`. `secondary-action` uses a quiet outlined action with `hover`. `border` is a decorative divider; use `border-control` when the boundary identifies a control. Focus uses a 3px outline with 5px offset. Never use color alone to explain status.

Success uses a restrained blue-teal only for a meaningful future status; warning uses an ochre/gold derivative; error uses a restrained red only for errors. These are semantic exceptions, not new brand accents. No success UI or fake success event is displayed. Disabled foreground/background remain readable and use a native disabled control where one exists. Hover, focus and status pairs are covered by contrast tests; recheck any newly composed background.

## Typography

Verified installed family names and local declarations in `src/main.tsx`: `Manrope Variable` for English headings; `Inter Variable` for English body; `Noto Kufi Arabic Variable` for Arabic headings; `IBM Plex Sans Arabic` for Arabic body, explicitly loaded at 400 and 500. Variable font root stylesheets use local Unicode-ranged WOFF2 assets. No CDN. Font synthesis is disabled. Do not request unshipped IBM weights.

| Role               | English                              | Arabic                       | Rhythm                             |
| ------------------ | ------------------------------------ | ---------------------------- | ---------------------------------- |
| Hero               | 34–68px, desktop fluid `--type-hero` | 32–56px independently scaled | EN 1.16; AR 1.65–1.7               |
| Mobile hero        | 34–42px                              | 32–42px                      | Natural wrapping, no fixed heights |
| Section title      | 28–44px                              | 26–40px                      | EN 1.25; AR 1.7                    |
| Card title         | 18px (directory 16px)                | 18px (directory 16px)        | AR 1.85                            |
| Body               | 17px; hero 18px                      | 19px; hero 19–20px           | EN 1.8–1.85; AR 1.8–1.95           |
| Card body          | 16px                                 | 18px                         | Comfortable paragraph rhythm       |
| Desktop navigation | 15px                                 | 17px                         | At least 44px interaction height   |
| Supporting labels  | 14px                                 | 16px                         | No clipping or truncation          |

All sizes are authored in rem or fluid clamps and respond to browser text settings. The documented px equivalents assume a 16px root. English headings use modest negative tracking; Arabic headings and labels always use zero tracking. Arabic has separate scale, weights, line heights, punctuation and wrapping. Never insert tracking between Arabic glyphs. Reading content is bounded to 68ch; introductory prose generally uses 37–52ch. Do not shrink body copy to force it into a layout.

## Spacing, geometry and layout

Spacing tokens: `--space-1` 4px, `2` 8px, `3` 12px, `4` 16px, `6` 24px, `8` 32px, `12` 48px, `16` 64px at the default root. Section padding is fluid 64–104px. Card padding is usually 20–28px, with 12–18px grid gaps. Use these established intervals; optical adjustments are allowed for the doorway and brand.

The shell is at most 1280px. Desktop gutters total 112px; below 1150px 64px; phones 40px; below 360px 32px. Reading pages are at most 950px. Assistant pages use the main shell with a 1.8:1 workspace/context split, then stack below 900px. Standard card grid: three columns, two below 900px, one below 700px. Directory: editorial introduction plus grouped two-column cards; full-width introduction below 1150px; single cards below 700px. All grids use bounded columns and preserve document order.

Breakpoints: 1350px (bilingual wordmark condenses), 1150px (navigation disclosure), 900px (tablet card/action and assistant composition), 700px (phone composition), 360px (narrow phone header/footer). These are layout thresholds, not device detection. At 320px the header may use two rows to retain readable language controls and 44px icon targets. At tablet widths the action sequence uses two columns, including with 200% text enlargement. No horizontal scroll is intentionally introduced.

Radii: small 6px, cards 12px, panels 20px. The doorway arch remains an identity shape, not a universal card radius. Borders are 1px; source/notice emphasis is 3px at the logical start. Elevation is limited to an understated panel/disclosure shadow (`--elevation`); depth comes principally from tonal surfaces. Icons: 18–21px utility, 24–27px educational, 30px action sequence, 44px page introduction. Interactive icons have a minimum 44×44px target.

## Reusable component contracts

| Foundation                              | Implementation / contract                                                                                                     |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Buttons                                 | `.button.primary`, `.button.secondary`, `.text-link`; semantic anchor for navigation, button for actions; visible hover/focus |
| Icon buttons                            | `.icon-button`; explicit localized accessible name, native disabled behavior, 44px target                                     |
| Navigation                              | Header NavLink/disclosure and Footer; page/section current state, skip link, Escape and outside press                         |
| Learning cards                          | `PathwayCard`, `ModuleCard` in `LearningCards.tsx`; typed registry, original icon, description, honest preview action/status  |
| Status                                  | `Status` in `Foundations.tsx`; text label, no fake activity dot, no live announcement for static status                       |
| Headings and containers                 | `.shell`, `.section`, `.section-intro`, `.eyebrow`, `.content-page`, `.page-lead`; semantic headings in page composition      |
| Breadcrumb                              | `Breadcrumb`; home anchor, current page, localized navigation name                                                            |
| Educational prose                       | `.prose`, `.preview-panel`, `.gate-list`, `Notice`; bounded reading width and clear review gates                              |
| Assistant identity/header               | `AssistantPreview`; doorway/book language, fixed navy header, development boundary                                            |
| Messages                                | `ChatMessage` user/assistant variants; explicit example/placeholder labels in this phase, natural RTL alignment               |
| References                              | `SourceReference`; currently a labeled empty source layout, no fabricated citation or endorsement                             |
| Welcome / empty state                   | Assistant welcome text and doorway emblem; no faux chat history                                                               |
| Suggested questions                     | `SuggestedQuestions`; static list in this phase, no event handlers or implied sending                                         |
| Future composer                         | Disabled visual row and native disabled send button; no input, textarea, form, editable element or question collection        |
| Loading / error / insufficient evidence | `AssistantState`, revealed by native details in `AssistantStateGallery`; static samples, no request or live-region simulation |
| Important notice                        | `Notice`; plain-language boundaries, no color-only meaning                                                                    |
| Footer                                  | Existing relevant navigation, mission, principles, theme-compatible wordmark and development disclosure                       |

Do not build unused widgets merely to expand the component inventory. Form/search fields, tabs, modal dialogs and tooltips remain deferred because no current feature uses them. When introduced, inherit these tokens, use persistent labels, keyboard semantics and accessible validation, and implement/test their actual behavior. Do not use hover-only tooltips for essential information.

Quran/Hadith containers are design contracts only, deliberately not populated or exported as unused components: distinct exact source, separate translation/explanation, work/edition/location, provenance and review metadata; Hadith authenticity with attribution; sufficient Arabic leading and no decorative scripture. Future content navigation/progress/source references must be added to the existing module components only with real reviewed data and appropriate semantics. No religious text, courses, retrieval or progress is implemented here.

## Motion, RTL and accessibility

Motion durations are 160ms and 240ms for restrained state transitions. Smooth anchor scrolling is allowed with reduced-motion opt-out. No ambient animation is needed; the hero is excellent as a static vector. Reduced motion disables every transition and animation and restores automatic scrolling.

Use logical padding/margins/borders and natural document direction. Mirror only the decorative hero in Arabic; never mirror text, brand letters or book icons. The bilingual desktop brand swaps the companion language with explicit lang/dir. The homepage supplication is exactly the founder-supplied wording, immediately before the footer and absent elsewhere.

Target WCAG 2.2 AA: semantic landmarks/headings, visible focus, consistent keyboard navigation, localized accessible names, text contrast ≥4.5:1, essential control boundaries/focus ≥3:1, no color-only signals, reduced motion, readable text scaling, correct html lang/dir. Decorative art is aria-hidden; the adjacent localized caption supplies the symbolic framing. Mobile navigation is a nonmodal disclosure, not a focus-trapping dialog. Routes focus main after navigation and preserve initial focus. No fake source links or fake AI output.

Automated axe/contrast checks do not establish full WCAG conformance. Manual screen-reader, forced-colors, physical device, full browser zoom, native Arabic editorial and founder visual reviews remain required. See VALIDATION.md and PHASE_01_3_DESIGN_REPORT.md for executed evidence and limits.
