# Assets and licenses

No final open-source license is assigned to FALAH's original code or design. Founder approval is required. This document records asset provenance and dependencies; it does not grant third-party rights.

## Original assets

The geometric nested-doorway symbol, SVG hero landscape, source-orbit drawing, favicon, wordmark arrangements, and page composition were created for this project in source. No stock photographs, music, sacred depictions or decorative scripture are included. No existing logo was intentionally copied; legal/trademark clearance is not established. Wordmark SVGs retain editable text and require the specified fonts or fallback; use the bundled web experience for accurate rendering. Before print/vector distribution, convert text to outlines using the licensed matching font and verify Arabic shaping and visual bounds.

## Fonts

| Family               | Package                               | Declared upstream license                            | Use              |
| -------------------- | ------------------------------------- | ---------------------------------------------------- | ---------------- |
| Manrope              | @fontsource-variable/manrope          | SIL Open Font License 1.1; installed notice verified | English headings |
| Inter                | @fontsource-variable/inter            | SIL Open Font License 1.1; installed notice verified | English body     |
| Noto Kufi Arabic     | @fontsource-variable/noto-kufi-arabic | SIL Open Font License 1.1; installed notice verified | Arabic headings  |
| IBM Plex Sans Arabic | @fontsource/ibm-plex-sans-arabic      | SIL Open Font License 1.1; installed notice verified | Arabic body      |

All four installed font packages are version 5.3.0. Their full OFL 1.1 notices under `public/licenses/` were verified on 2026-11-25 against each installed LICENSE file and matched exactly, including the package-name prefix added by the copy script. The Lucide notice also matched. These notices are included in the production build. Fonts are served locally through Vite, without remote Google Fonts requests. Preserve copyright/attribution and reserved font name conditions. Do not sell fonts by themselves or assume license coverage for modified fonts. The project's distribution license does not replace font terms.

The installed variable-font packages export `.` to `index.css`; they do not contain `latin.css` or `arabic.css`. Imports now use those verified root exports. Declared families are exactly `Manrope Variable` (200–800), `Inter Variable` (100–900), and `Noto Kufi Arabic Variable` (100–900), normal variable weight axes. Root stylesheets contain Unicode-ranged subsets and local WOFF2 URLs; importing them adds no UI language. IBM Plex Sans Arabic retains the verified `arabic-400.css` and `arabic-500.css` exports with family `IBM Plex Sans Arabic`. Browser tests loaded all four families successfully and reported no failed asset requests in both languages/themes. The table's installed-notice verification is now complete; it is not a blanket license audit of other dependencies.

Official upstream references: [Manrope](https://github.com/sharanda/manrope), [Inter](https://github.com/rsms/inter), [Noto Arabic fonts](https://github.com/notofonts/arabic), [IBM Plex](https://github.com/IBM/plex). The actual installed notices govern. See VALIDATION.md for whether installation and notice copying succeeded.

No Amiri Quran package is installed or used. Its future use requires exact font/edition licensing and religious text-rendering verification. No religious source data or translation license has been approved; see KNOWLEDGE_BASE_PLAN.

## Libraries

Lucide icons are from lucide-react; retain its ISC notice. React, router, localization, build/test and styling packages remain under their respective package notices. Preserve third-party notices when distributing a build and inspect newly introduced transitive dependencies. Installation and lockfile are necessary to establish the exact dependency inventory; a declared package range alone is not a license audit.
