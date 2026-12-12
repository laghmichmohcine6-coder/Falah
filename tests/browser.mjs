import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = process.env.FALAH_TEST_URL || 'http://127.0.0.1:5173';
const output = 'test-results';
const screenshots =
  process.env.FALAH_SCREENSHOT_DIRECTORY || 'docs/screenshots/phase-01.3';
await fs.mkdir(output, { recursive: true });
await fs.mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.FALAH_BROWSER_CHANNEL
    ? { channel: process.env.FALAH_BROWSER_CHANNEL }
    : {}),
});
const reports = [];
try {
  for (const language of ['en', 'ar']) {
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({
        locale: language,
        colorScheme: theme,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors = [];
      const external = [];
      const failedRequests = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('requestfailed', (request) =>
        failedRequests.push({
          url: request.url(),
          error: request.failure()?.errorText,
        }),
      );
      page.on('response', (response) => {
        if (response.status() >= 400)
          failedRequests.push({
            url: response.url(),
            status: response.status(),
          });
      });
      page.on('request', (request) => {
        if (
          !request.url().startsWith(base) &&
          !request.url().startsWith('data:')
        )
          external.push(request.url());
      });
      await page.goto(base);
      await page.evaluate(() => document.fonts.ready);
      const fontEvidence = await page.evaluate(async () => {
        const expected = [
          ['Manrope Variable', 'Knowledge'],
          ['Inter Variable', 'Knowledge'],
          ['Noto Kufi Arabic Variable', 'العلم النافع'],
          ['IBM Plex Sans Arabic', 'العلم النافع'],
          ['IBM Plex Sans Arabic', 'العلم النافع', '500'],
        ];
        const loaded = [];
        for (const [family, sample, weight = '400'] of expected) {
          const faces = await document.fonts.load(
            `${weight} 20px "${family}"`,
            sample,
          );
          loaded.push({
            family,
            weight,
            loadedFaces: faces.length,
            ready:
              faces.length > 0 &&
              faces.every((face) => face.status === 'loaded'),
          });
        }
        return loaded;
      });
      assert.ok(
        fontEvidence.every((font) => font.ready),
        JSON.stringify(fontEvidence),
      );
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(
        await page.locator('html').getAttribute('dir'),
        language === 'ar' ? 'rtl' : 'ltr',
      );
      assert.equal(
        await page.locator('html').getAttribute('data-theme'),
        theme,
      );
      for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
        await page.evaluate(() => window.scrollTo(0, 0));
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        assert.equal(
          overflow,
          false,
          `${language}/${theme} overflow at ${width}px`,
        );
        const accessibility = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        assert.deepEqual(
          accessibility.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
          [],
          `${language}/${theme}/${width} accessibility`,
        );
        if ([390, 1440].includes(width))
          await page.screenshot({
            path: `${screenshots}/${language}-${theme}-${width}.png`,
            fullPage: true,
          });
        reports.push({
          language,
          theme,
          width,
          overflow,
          axeViolations: accessibility.violations.length,
          fonts: fontEvidence,
        });
        console.log(
          `PASS ${language}/${theme}/${width}px: fonts, overflow, axe`,
        );
      }
      await page.setViewportSize({ width: 390, height: 844 });
      const menu = page.locator('button[aria-controls="main-navigation"]');
      assert.equal(
        await menu.getAttribute('aria-label'),
        language === 'ar' ? 'فتح قائمة التنقل' : 'Open navigation',
      );
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      assert.equal(
        await menu.evaluate((element) => element === document.activeElement),
        true,
      );
      const links = [
        ...new Set(
          await page
            .locator('a')
            .evaluateAll((elements) =>
              elements.map((a) => a.getAttribute('href')),
            ),
        ),
      ];
      for (const link of links) {
        assert.ok(link && !link.startsWith('http'), `Unexpected link: ${link}`);
        if (link.startsWith('#') || link.includes('/#')) {
          await page.goto(base);
          const hash = link.split('#')[1];
          assert.equal(
            await page.locator(`[id="${hash}"]`).count(),
            1,
            `Missing hash: ${hash}`,
          );
        } else {
          const response = await page.goto(`${base}${link}`);
          assert.equal(response.status(), 200);
          assert.equal(await page.locator('h1').count(), 1);
          if (link !== '/')
            assert.equal(await page.locator('.supplication').count(), 0);
        }
      }
      await page.goto(`${base}/knowledge-assistant`);
      assert.equal(await page.getByRole('textbox').count(), 0);
      assert.equal(await page.locator('.status-label').count(), 1);
      await page.goto(`${base}/does-not-exist/nested`);
      assert.match(
        await page.locator('h1').innerText(),
        language === 'ar' ? /غير موجود/ : /not here/,
      );
      await page.goto(base);
      await page
        .getByRole('button', {
          name: language === 'ar' ? 'English' : 'العربية',
          exact: true,
        })
        .first()
        .click();
      const changedLanguage = language === 'en' ? 'ar' : 'en';
      await page.evaluate(() => document.fonts.ready);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.locator('html').getAttribute('lang'),
        changedLanguage,
      );
      const currentTheme = await page
        .locator('html')
        .getAttribute('data-theme');
      const themeButton = page.locator('.theme-toggle');
      await themeButton.click();
      await page.evaluate(() => document.fonts.ready);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      assert.notEqual(
        await page.locator('html').getAttribute('data-theme'),
        currentTheme,
      );
      assert.deepEqual(errors, [], 'Browser console/page errors');
      assert.deepEqual(
        failedRequests,
        [],
        'Failed page, font or asset requests',
      );
      assert.deepEqual(external, [], 'Unexpected third-party requests');
      await context.close();
    }
  }
  await fs.writeFile(
    `${output}/browser-report.json`,
    JSON.stringify({ base, reports, result: 'passed' }, null, 2),
  );
  console.log(
    `Passed ${reports.length} viewport/language/theme checks, route, preference, menu, network and accessibility assertions.`,
  );
} finally {
  await browser.close();
}
