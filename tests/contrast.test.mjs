import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/index.css', 'utf8');
function tokens(block) {
  return Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/gi)].map((match) => [
      match[1],
      match[2],
    ]),
  );
}
const light = tokens(css.match(/:root\s*\{([^}]+)\}/s)[1]);
const dark = {
  ...light,
  ...tokens(css.match(/:root\[data-theme='dark'\]\s*\{([^}]+)\}/s)[1]),
};
function luminance(hex) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((value) => parseInt(value, 16) / 255)
    .map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
function ratio(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
for (const [name, theme] of Object.entries({ light, dark })) {
  for (const background of ['bg', 'bg-secondary', 'surface', 'elevated']) {
    for (const foreground of ['text', 'muted', 'accent']) {
      test(`${name}: ${foreground} on ${background} meets 4.5:1`, () => {
        assert.ok(
          ratio(theme[foreground], theme[background]) >= 4.5,
          `Contrast ${ratio(theme[foreground], theme[background]).toFixed(2)}:1`,
        );
      });
    }
  }
  test(`${name}: primary action text meets 4.5:1`, () => {
    assert.ok(ratio(theme.action, theme['on-action']) >= 4.5);
  });
  test(`${name}: focus on page meets 3:1`, () => {
    assert.ok(ratio(theme.focus, theme.bg) >= 3);
  });
}
for (const foreground of ['journey-text', 'journey-muted', 'journey-gold']) {
  test(`fixed navy section: ${foreground} meets 4.5:1`, () => {
    assert.ok(ratio(light[foreground], light['journey-bg']) >= 4.5);
  });
}
for (const [name, theme] of Object.entries({ light, dark })) {
  for (const background of ['bg', 'bg-secondary', 'surface', 'elevated']) {
    for (const foreground of [
      'secondary-text',
      'success',
      'warning',
      'error',
    ]) {
      test(`${name}: semantic ${foreground} on ${background} meets 4.5:1`, () => {
        assert.ok(ratio(theme[foreground], theme[background]) >= 4.5);
      });
    }
    test(`${name}: focus on ${background} meets 3:1`, () => {
      assert.ok(ratio(theme.focus, theme[background]) >= 3);
    });
  }
  test(`${name}: disabled label remains readable`, () => {
    assert.ok(ratio(theme['disabled-text'], theme['disabled-bg']) >= 4.5);
  });
  test(`${name}: action hover preserves text contrast`, () => {
    assert.ok(ratio(theme['on-action'], theme['action-hover']) >= 4.5);
  });
  test(`${name}: control border is visible on the page`, () => {
    assert.ok(ratio(theme['border-control'], theme.bg) >= 3);
  });
}
