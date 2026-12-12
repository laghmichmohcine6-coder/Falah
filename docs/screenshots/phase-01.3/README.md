# Phase 01.3 actual browser captures

Chrome via Playwright, loaded local fonts, reduced motion, real local application. Full homepage: 1440px desktop and 390px phone. Captures preserve the eight Phase 01 images in the sibling phase-01 folder. Technical verification and agent visual review are separate from founder acceptance, which is pending.

| Capture                               | File                                             |
| ------------------------------------- | ------------------------------------------------ |
| EN light desktop full homepage        | [en-light-1440.png](en-light-1440.png)           |
| EN light mobile full homepage         | [en-light-390.png](en-light-390.png)             |
| EN dark desktop full homepage         | [en-dark-1440.png](en-dark-1440.png)             |
| EN dark mobile full homepage          | [en-dark-390.png](en-dark-390.png)               |
| AR light desktop full homepage        | [ar-light-1440.png](ar-light-1440.png)           |
| AR light mobile full homepage         | [ar-light-390.png](ar-light-390.png)             |
| AR dark desktop full homepage         | [ar-dark-1440.png](ar-dark-1440.png)             |
| AR dark mobile full homepage          | [ar-dark-390.png](ar-dark-390.png)               |
| Desktop hero                          | [desktop-hero.png](desktop-hero.png)             |
| Arabic hero                           | [arabic-hero.png](arabic-hero.png)               |
| Visitor pathways                      | [visitor-pathways.png](visitor-pathways.png)     |
| Homepage assistant preview            | [assistant-homepage.png](assistant-homepage.png) |
| Dedicated assistant desktop full page | [assistant-1440.png](assistant-1440.png)         |
| Dedicated assistant mobile full page  | [assistant-390.png](assistant-390.png)           |
| Additional expanded state samples     | [assistant-states.png](assistant-states.png)     |

Reproduce: set `FALAH_BROWSER_CHANNEL=chrome` and `FALAH_TEST_URL=http://127.0.0.1:5175`, run `npm run test:browser` then `npm run test:design` against the local server. The first suite captures eight full homepages; the second captures focused sections and assistant pages. Evidence covers layout, not complete accessibility conformance. See the design report for manual review requirements.
