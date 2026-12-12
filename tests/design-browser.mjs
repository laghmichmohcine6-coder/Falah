import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = process.env.FALAH_TEST_URL || 'http://127.0.0.1:5175';
const directory =
  process.env.FALAH_SCREENSHOT_DIRECTORY || 'docs/screenshots/phase-01.3';
await fs.mkdir(directory, { recursive: true });
await fs.mkdir('test-results', { recursive: true });
const reports = [];
const browser = await chromium.launch({
  channel: process.env.FALAH_BROWSER_CHANNEL || 'chrome',
});
try {
  for (const language of ['en', 'ar'])
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({
        locale: language,
        colorScheme: theme,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors = [],
        external = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      page.on('requestfailed', (r) => errors.push(r.url()));
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
      });
      page.on('request', (r) => {
        if (!r.url().startsWith(base) && !r.url().startsWith('data:'))
          external.push(r.url());
      });
      await page.goto(`${base}/knowledge-assistant`);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
          `${language}/${theme}/${width} assistant overflow`,
        );
        assert.equal(
          await page
            .locator('input,textarea,[contenteditable="true"],form')
            .count(),
          0,
        );
        assert.equal(
          await page.locator('.future-composer button').isDisabled(),
          true,
        );
        await page.locator('.state-gallery').evaluate((el) => {
          el.open = true;
        });
        const axe = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();
        assert.deepEqual(
          axe.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.target),
          })),
          [],
          `${language}/${theme}/${width} assistant axe`,
        );
        reports.push({
          language,
          theme,
          width,
          page: 'assistant',
          axeViolations: axe.violations.length,
          overflow: false,
        });
        await page.locator('.state-gallery').evaluate((el) => {
          el.open = false;
        });
        if (
          language === 'en' &&
          theme === 'light' &&
          [390, 1440].includes(width)
        ) {
          await page.evaluate(() => scrollTo(0, 0));
          await page.screenshot({
            path: `${directory}/assistant-${width}.png`,
            fullPage: true,
          });
        }
      }
      // A tall viewport lets focused sections fit beneath the sticky header.
      await page.setViewportSize({ width: 1440, height: 1800 });
      await page.locator('.state-gallery summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(
        await page.locator('.state-gallery').getAttribute('open'),
        '',
      );
      if (language === 'en' && theme === 'light')
        await page
          .locator('.assistant-workspace')
          .screenshot({ path: `${directory}/assistant-states.png` });
      await page.goto(base);
      await page.evaluate(() => document.fonts.ready);
      if (theme === 'light') {
        await page.locator('.hero').screenshot({
          path: `${directory}/${language === 'en' ? 'desktop-hero' : 'arabic-hero'}.png`,
        });
        if (language === 'en') {
          await page
            .locator('#journeys')
            .screenshot({ path: `${directory}/visitor-pathways.png` });
          await page
            .locator('#assistant-preview')
            .screenshot({ path: `${directory}/assistant-homepage.png` });
        }
      }
      // Text-only enlargement checks reflow independently of device pixel scaling.
      for (const route of ['/', '/knowledge-assistant']) {
        await page.goto(`${base}${route}`);
        await page.setViewportSize({ width: 768, height: 1000 });
        await page.evaluate(
          () => (document.documentElement.style.fontSize = '200%'),
        );
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
          `${language}/${theme}/${route} 200% text overflow`,
        );
        reports.push({
          language,
          theme,
          page: route,
          textResize: '200%',
          width: 768,
          overflow: false,
        });
        await page.evaluate(
          () => (document.documentElement.style.fontSize = ''),
        );
        await page.setViewportSize({ width: 320, height: 844 });
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
          '320px reflow',
        );
      }
      await page.goto(base);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('.menu-toggle').click();
      for (const link of await page.locator('.main-nav a').all()) {
        const box = await link.boundingBox();
        assert.ok(box.height >= 44);
      }
      await page.keyboard.press('Escape');
      assert.equal(
        await page
          .locator('.menu-toggle')
          .evaluate((el) => el === document.activeElement),
        true,
      );
      assert.deepEqual(errors, []);
      assert.deepEqual(external, []);
      console.log(
        `PASS ${language}/${theme}: assistant matrix, keyboard states, enlarged text, menu targets`,
      );
      await context.close();
    }
  await fs.writeFile(
    'test-results/design-browser-report.json',
    JSON.stringify({ base, reports, result: 'PASS' }, null, 2),
  );
} finally {
  await browser.close();
}
