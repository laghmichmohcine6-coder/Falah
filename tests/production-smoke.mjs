import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const reports = [];
try {
  for (const language of ['en', 'ar'])
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({
        locale: language,
        colorScheme: theme,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('requestfailed', (request) =>
        errors.push(request.url() + ' ' + request.failure()?.errorText),
      );
      page.on('response', (response) => {
        if (response.status() >= 400)
          errors.push(response.status() + ' ' + response.url());
      });
      const response = await page.goto('http://127.0.0.1:4173/');
      assert.equal(response.status(), 200);
      await page.locator('h1').waitFor();
      await page.evaluate(() => document.fonts.ready);
      // Browser favicon requests can outlive document/font readiness; finish them before navigation.
      await page.waitForLoadState('networkidle');
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      assert.equal(
        await page.locator('html').getAttribute('dir'),
        language === 'ar' ? 'rtl' : 'ltr',
      );
      assert.equal(
        await page.locator('html').getAttribute('data-theme'),
        theme,
      );
      assert.equal(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).scrollBehavior,
        ),
        'auto',
      );
      const families = await page.locator('h1').evaluate((element) => ({
        heading: getComputedStyle(element).fontFamily,
        body: getComputedStyle(document.body).fontFamily,
      }));
      assert.ok(
        families.heading.includes(
          language === 'ar' ? 'Noto Kufi Arabic Variable' : 'Manrope Variable',
        ),
      );
      assert.ok(
        families.body.includes(
          language === 'ar' ? 'IBM Plex Sans Arabic' : 'Inter Variable',
        ),
      );
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'), '#main');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
      assert.equal(await page.locator('.supplication').count(), 1);
      assert.equal(
        await page
          .locator('.supplication')
          .evaluate(
            (element) => element.parentElement.nextElementSibling.tagName,
          ),
        'FOOTER',
      );
      await page.goto('http://127.0.0.1:4173/quran');
      await page.locator('h1').waitFor();
      await page.waitForLoadState('networkidle');
      assert.equal(await page.locator('.supplication').count(), 0);
      assert.equal(await page.locator('.status-label').count(), 1);
      assert.deepEqual(errors, []);
      reports.push({ language, theme, families, result: 'PASS' });
      await context.close();
    }
  await fs.writeFile(
    'test-results/production-smoke.json',
    JSON.stringify(reports, null, 2),
  );
  console.log(JSON.stringify(reports, null, 2));
} finally {
  await browser.close();
}
