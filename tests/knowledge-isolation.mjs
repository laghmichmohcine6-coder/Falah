import assert from 'node:assert/strict';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
const base = process.env.FALAH_TEST_URL || 'http://127.0.0.1:5177';
const routes = [
  '/knowledge/datasets/incoming/quran-uthmani.txt',
  '/knowledge/datasets/incoming/quran-data.xml',
  '/knowledge/datasets/incoming/quranenc-en-list.json',
  '/knowledge/datasets/incoming/english_rwwad.sqlite',
  '/knowledge/datasets/incoming/english-rwwad-1.0.21.falah.json',
  '/knowledge/registry/notices/tanzil-uthmani-1.1-original-notice.txt',
  '/knowledge/datasets/raw/README.md',
  '/.local/knowledge/falah.sqlite',
  '/.local/knowledge/registry-generations/quran-02-2/sources.json',
  '/.local/knowledge/local-development/tanzil-1-1/knowledge.sqlite',
  '/.local/knowledge/local-development/tanzil-1-1/founder-decision.json',
  '/.local/knowledge/local-development/tanzil-1-1/policy.json',
  '/knowledge/datasets/incoming/hadeethenc/ar/original.sqlite',
  '/knowledge/datasets/incoming/hadeethenc/en/original.sqlite',
  '/knowledge/datasets/incoming/hadeethenc/ar/ar.sqlite',
  '/knowledge/datasets/incoming/hadeethenc/ar/ar.sqlite.zip',
  '/knowledge/datasets/incoming/hadeethenc/en/en.sqlite',
  '/knowledge/datasets/incoming/hadeethenc/en/en.sqlite.zip',
  '/knowledge/registry/candidates/hadeethenc.json',
  '/kNowledge/datasets/incoming/quran-uthmani.txt',
  '/knowledge%2Fdatasets%2Fincoming%2Fquran-uthmani.txt',
  '/@fs/D:/MOHCINE%20LAGHMICH/Falah/.local/knowledge/local-development/tanzil-1-1/knowledge.sqlite',
];
for (const route of routes) {
  const response = await fetch(new URL(route, base));
  const body = await response.text();
  assert.equal(response.status, 403, 'Sensitive file must be denied: ' + route);
  assert.equal(
    body.includes('Tanzil Quran Text'),
    false,
    'Original notice leaked',
  );
  assert.equal(body.includes('SQLite format 3'), false, 'SQLite bytes leaked');
}
async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(file)));
    else files.push(file);
  }
  return files;
}
const files = await walk('dist');
assert.equal(
  files.some((file) =>
    /knowledge|datasets|rwwad|uthmani|\.sqlite$/i.test(file),
  ),
  false,
  'Knowledge artifact in production build',
);
const js = (
  await Promise.all(
    files.filter((f) => f.endsWith('.js')).map((f) => readFile(f, 'utf8')),
  )
).join('\n');
assert.equal(
  /node:sqlite|english_rwwad|rawDatasetSha256|tanzil-quran:ayah/.test(js),
  false,
  'Knowledge data/code in frontend JavaScript',
);
const report = {
  result: 'PASS',
  baseUrl: base,
  routes: routes.map((route) => ({ route, status: 403, contentLeaked: false })),
  knowledgeNotInBuild: true,
};
await writeFile(
  new URL(base).port === '4173'
    ? 'knowledge/reports/phase-02.4.1-preview-isolation.json'
    : 'knowledge/reports/phase-02.4.1-isolation.json',
  JSON.stringify(report, null, 2) + '\n',
);
console.log(
  JSON.stringify({
    result: 'PASS',
    deniedPaths: routes.length,
    knowledgeNotInBuild: true,
  }),
);
