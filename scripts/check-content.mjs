import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const en = JSON.parse(
  await fs.readFile('src/i18n/locales/en/translation.json', 'utf8'),
);
const ar = JSON.parse(
  await fs.readFile('src/i18n/locales/ar/translation.json', 'utf8'),
);
function flatten(value, path = '') {
  if (typeof value === 'string') return { [path]: value };
  return Object.assign(
    {},
    ...Object.entries(value).map(([key, child]) =>
      flatten(child, `${path}.${key}`),
    ),
  );
}
const english = flatten(en),
  arabic = flatten(ar);
assert.deepEqual(Object.keys(english).sort(), Object.keys(arabic).sort());
assert.ok(
  [...Object.values(english), ...Object.values(arabic)].every((value) =>
    value.trim(),
  ),
);
assert.equal(
  ar.supplication.text,
  'اللهم اغفر لنا ولوالدينا، وتقبّل منا هذا العمل، واجعله علماً نافعاً وأجراً لا ينقطع.',
);
assert.equal(
  en.supplication.text,
  'O Allah, forgive us and our parents, accept this work from us, and make it beneficial knowledge and a lasting reward.',
);
assert.equal(Object.keys(en.modules).length, 11);
const files = [
  'README.md',
  ...[
    'PROJECT_VISION',
    'ARCHITECTURE',
    'DESIGN_SYSTEM',
    'CONTENT_POLICY',
    'KNOWLEDGE_BASE_PLAN',
    'AI_SAFETY_POLICY',
    'ROADMAP',
    'SUSTAINABILITY',
    'ACCESSIBILITY',
    'ASSET_LICENSES',
  ].map((name) => `docs/${name}.md`),
];
for (const file of files) assert.ok((await fs.stat(file)).size > 0, file);
const assets = (await fs.readdir('public/brand')).filter((name) =>
  name.endsWith('.svg'),
);
assert.equal(assets.length, 10);
assert.ok((await fs.stat('public/icons/favicon.svg')).size > 0);
console.log(
  `PASS: ${Object.keys(english).length} matching nonempty translation entries, exact bilingual supplication, 11 modules, 11 required documents, 10 logo variants and favicon.`,
);
console.log(
  'Static content checks only; no claim of browser rendering, accessibility conformance or dependency-aware TypeScript validation.',
);
