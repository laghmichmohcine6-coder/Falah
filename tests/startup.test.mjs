import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync('public/preferences.js', 'utf8');
function initialize({
  saved = {},
  browser = 'en-US',
  dark = false,
  blocked = false,
} = {}) {
  const html = { dataset: {}, lang: '', dir: '' };
  runInNewContext(script, {
    document: { documentElement: html },
    navigator: { language: browser },
    matchMedia: () => ({ matches: dark }),
    localStorage: {
      getItem: (key) => {
        if (blocked) throw new Error('Storage blocked');
        return saved[key] ?? null;
      },
    },
  });
  return html;
}
test('first visit follows dark OS preference before rendering', () => {
  assert.equal(initialize({ dark: true }).dataset.theme, 'dark');
});
test('first visit uses light OS preference', () => {
  assert.equal(initialize().dataset.theme, 'light');
});
test('explicit theme overrides system preference', () => {
  assert.equal(
    initialize({ saved: { 'falah.theme': 'light' }, dark: true }).dataset.theme,
    'light',
  );
});
test('Arabic browser language starts in Arabic with RTL', () => {
  const html = initialize({ browser: 'ar-MA' });
  assert.equal(html.lang, 'ar');
  assert.equal(html.dir, 'rtl');
});
test('stored English overrides Arabic browser language with LTR', () => {
  const html = initialize({ saved: { 'falah.language': 'en' }, browser: 'ar' });
  assert.equal(html.lang, 'en');
  assert.equal(html.dir, 'ltr');
});
test('unsupported language and theme values fall back to supported defaults', () => {
  const html = initialize({
    saved: { 'falah.language': 'fr', 'falah.theme': 'invalid' },
    browser: 'es',
    dark: true,
  });
  assert.equal(html.lang, 'en');
  assert.equal(html.dir, 'ltr');
  assert.equal(html.dataset.theme, 'dark');
});
test('blocked local storage preserves system and browser defaults', () => {
  const html = initialize({ blocked: true, browser: 'ar-SA', dark: true });
  assert.equal(html.lang, 'ar');
  assert.equal(html.dir, 'rtl');
  assert.equal(html.dataset.theme, 'dark');
});
