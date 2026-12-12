# Accessibility

Target: WCAG 2.2 AA. This is a design and implementation target, not certification or a claim of complete conformance.

## Implemented foundations

Semantic header/nav/main/section/article/aside/footer structure, one page-level heading, ordered heading hierarchy, a first keyboard skip link, visible focus rings, real anchors and buttons, accessible language pressed states, labeled theme and menu buttons, and translated route content. Artwork is decorative and hidden from assistive technology; meaningful text remains HTML. The personal supplication is an aside with a localized label, not a religious quotation claim.

The nonmodal mobile disclosure supports Escape, outside press, a named trigger with expanded/controls state, first-link focus on opening and return on Escape. Desktop breakpoint changes close it. Main content receives focus on route changes. The rest of the document remains available; no modal trap or false dialog role.

Natural document direction is set on html, with logical margins/padding/borders. Arabic uses appropriate shaping fonts and separate line heights without letter spacing. Text and actions use contrast-conscious semantic tokens. Decorative gold is not used as small body text. Content is finite, no autoplay or continuous animation, and reduced-motion users receive no smooth scrolling or transitions.

## Verification protocol

Automated interaction tests cover language changes, direction, preference persistence, navigation, preview pages, menu Escape/focus, translated errors and exact supplication. Browser checks should run seven widths (320, 375, 390, 768, 1024, 1440, 1920) in both languages and themes, axe analysis, overflow checks, all local links and browser error capture. See VALIDATION.md for what actually ran.

Manual acceptance should cover all keyboard paths, 200% and 400% zoom, browser text scaling, high-contrast/forced-color settings, NVDA/Firefox or Chrome on Windows, VoiceOver/Safari on macOS/iOS, TalkBack/Chrome, Arabic reading order and pronunciation, touch targets, focus obstruction by sticky navigation and fallback font behavior. Automated axe scans are not proof of full accessibility. Dedicated user review and configured feedback remain pending.
