import { test } from 'node:test';
import type { TestContext } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { deflateRawSync } from 'node:zlib';
import {
  inspectHadithDirectory,
  inspectHadithOriginal,
} from '../knowledge/core/hadith-inspection.ts';
import { inspectHadithZip, zipCrc32 } from '../knowledge/core/hadith-zip.ts';
import { adaptHadeethencRows } from '../knowledge/core/hadeethenc.ts';
import type { HadeethencRows } from '../knowledge/core/hadeethenc.ts';
import { marker, setup } from './knowledge-fixtures.ts';
import { sha256 } from '../knowledge/core/safety.ts';
import { requireHadithEvidenceEligibility } from '../knowledge/core/hadith.ts';
import { importDataset } from '../knowledge/core/ingest.ts';

// Deliberately tiny ZIP writer for synthetic containers, never used for source acquisition.
function zip(filename: string, data: Buffer) {
  const name = Buffer.from(filename),
    compressed = deflateRawSync(data);
  const local = Buffer.alloc(30),
    central = Buffer.alloc(46),
    end = Buffer.alloc(22);
  local.writeUInt32LE(0x04034b50);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(zipCrc32(data), 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  central.writeUInt32LE(0x02014b50);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(zipCrc32(data), 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  end.writeUInt32LE(local.length + name.length + compressed.length, 16);
  return Buffer.concat([local, name, compressed, central, name, end]);
}
function files(t: TestContext) {
  mkdirSync('.local/tests', { recursive: true });
  const directory = mkdtempSync(path.resolve('.local/tests/hadith-zip-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const dbFile = path.join(directory, 'source.sqlite');
  const db = new DatabaseSync(dbFile);
  db.exec('CREATE TABLE synthetic_only(id INTEGER PRIMARY KEY, text TEXT)');
  db.prepare('INSERT INTO synthetic_only VALUES(1,?)').run(marker);
  db.close();
  return { directory, bytes: readFileSync(dbFile) };
}
test('ARCHIVE synthetic: ZIP only is inspected without filesystem extraction', (t) => {
  const f = files(t);
  rmSync(path.join(f.directory, 'source.sqlite'));
  writeFileSync(
    path.join(f.directory, 'source.sqlite.zip'),
    zip('source.sqlite', f.bytes),
  );
  const r = inspectHadithDirectory(
    path.dirname(f.directory),
    path.basename(f.directory),
  );
  assert.equal(r.archive?.format, 'ZIP');
  assert.equal(r.database, null);
  assert.equal(r.archiveDatabaseBytesMatch, null);
});
test('ARCHIVE synthetic: ZIP and matching SQLite form one unambiguous pair', (t) => {
  const f = files(t);
  writeFileSync(
    path.join(f.directory, 'source.sqlite.zip'),
    zip('source.sqlite', f.bytes),
  );
  const r = inspectHadithDirectory(
    path.dirname(f.directory),
    path.basename(f.directory),
  );
  assert.equal(r.archiveDatabaseBytesMatch, true);
  assert.equal(r.database?.sha256, sha256(f.bytes));
});
test('ARCHIVE synthetic: multiple SQLite files remain ambiguous', (t) => {
  const f = files(t);
  writeFileSync(path.join(f.directory, 'another.db'), f.bytes);
  assert.throws(
    () =>
      inspectHadithDirectory(
        path.dirname(f.directory),
        path.basename(f.directory),
      ),
    /HADITH_ORIGINAL_FILE_AMBIGUOUS/,
  );
});
test('ARCHIVE synthetic: multiple ZIPs remain ambiguous', (t) => {
  const f = files(t);
  for (const n of ['one.zip', 'two.zip'])
    writeFileSync(path.join(f.directory, n), zip('source.sqlite', f.bytes));
  assert.throws(
    () =>
      inspectHadithDirectory(
        path.dirname(f.directory),
        path.basename(f.directory),
      ),
    /HADITH_ORIGINAL_FILE_AMBIGUOUS/,
  );
});
test('ARCHIVE synthetic: mismatched extracted bytes are rejected before SQLite access', (t) => {
  const f = files(t);
  writeFileSync(
    path.join(f.directory, 'source.sqlite.zip'),
    zip('source.sqlite', f.bytes),
  );
  const altered = Buffer.from(f.bytes);
  altered[100] ^= 1;
  writeFileSync(path.join(f.directory, 'source.sqlite'), altered);
  assert.throws(
    () =>
      inspectHadithDirectory(
        path.dirname(f.directory),
        path.basename(f.directory),
      ),
    /HADITH_ARCHIVE_DATABASE_BYTES_MISMATCH/,
  );
});
test('ARCHIVE synthetic: wrong extracted filename is rejected', (t) => {
  const f = files(t);
  writeFileSync(
    path.join(f.directory, 'source.sqlite.zip'),
    zip('other.sqlite', f.bytes),
  );
  assert.throws(
    () =>
      inspectHadithDirectory(
        path.dirname(f.directory),
        path.basename(f.directory),
      ),
    /HADITH_ARCHIVE_DATABASE_NAME_MISMATCH/,
  );
});
test('ARCHIVE synthetic: notices and metadata are classified without becoming candidates', (t) => {
  const f = files(t);
  writeFileSync(path.join(f.directory, 'NOTICE.txt'), marker);
  writeFileSync(path.join(f.directory, 'metadata.json'), '{}');
  const r = inspectHadithDirectory(
    path.dirname(f.directory),
    path.basename(f.directory),
  );
  assert.equal(r.notices.length, 1);
  assert.equal(r.metadata.length, 1);
  writeFileSync(path.join(f.directory, 'run.exe'), marker);
  assert.throws(
    () =>
      inspectHadithDirectory(
        path.dirname(f.directory),
        path.basename(f.directory),
      ),
    /HADITH_UNEXPECTED_INCOMING_FILE/,
  );
});
test('ARCHIVE synthetic: traversal absolute and unexpected entry names are rejected', (t) => {
  const f = files(t);
  for (const name of [
    '../source.sqlite',
    '/source.sqlite',
    'C:\\source.sqlite',
    'folder/source.sqlite',
    'run.sql',
  ])
    assert.throws(
      () => inspectHadithZip(zip(name, f.bytes)),
      /HADITH_ZIP_UNSAFE_OR_UNSUPPORTED/,
    );
});
test('ARCHIVE synthetic: extra entries encryption symlinks and oversize declarations are rejected', (t) => {
  const f = files(t),
    original = zip('source.sqlite', f.bytes);
  const central = original.readUInt32LE(original.length - 6);
  for (const mutate of [
    (b: Buffer) => b.writeUInt16LE(2, b.length - 12),
    (b: Buffer) => b.writeUInt16LE(1, central + 8),
    (b: Buffer) => b.writeUInt32LE((0xa1ff * 65536) >>> 0, central + 38),
    (b: Buffer) => b.writeUInt32LE(33 * 1024 * 1024, central + 24),
  ]) {
    const b = Buffer.from(original);
    mutate(b);
    assert.throws(
      () => inspectHadithZip(b),
      /HADITH_ZIP_UNSAFE_OR_UNSUPPORTED/,
    );
  }
});
test('ARCHIVE synthetic: CRC corruption and truncated archives fail closed', (t) => {
  const f = files(t),
    b = zip('source.sqlite', f.bytes),
    central = b.readUInt32LE(b.length - 6);
  b.writeUInt32LE(0, 14);
  b.writeUInt32LE(0, central + 16);
  assert.throws(() => inspectHadithZip(b), /HADITH_ZIP_UNSAFE_OR_UNSUPPORTED/);
  assert.throws(
    () => inspectHadithZip(b.subarray(0, b.length - 2)),
    /HADITH_ZIP_UNSAFE_OR_UNSUPPORTED/,
  );
});
test('ARCHIVE synthetic: SQLite signature alone cannot pass integrity inspection', (t) => {
  const f = files(t);
  const bad = Buffer.alloc(1024);
  Buffer.from('SQLite format 3\0').copy(bad);
  writeFileSync(path.join(f.directory, 'broken.sqlite'), bad);
  assert.throws(() =>
    inspectHadithOriginal(path.join(f.directory, 'broken.sqlite')),
  );
});
export function syntheticRows(): [HadeethencRows, HadeethencRows] {
  const make = (language: 'ar' | 'en'): HadeethencRows => ({
    language,
    sha256: sha256(`${marker}-${language}`),
    categories: [{ id: 1, title: marker, num: 1, parent_id: 0 }],
    links: [{ id: 1, category_id: 1, hadeeth_id: 7 }],
    rows: [
      {
        id: 7,
        title: marker,
        hadeeth: marker,
        explanation: marker,
        hints: JSON.stringify([marker + ' benefit']),
        grade: marker + ' unclassified',
        attribution: marker + ' raw reference, not publisher',
        ...(language === 'ar'
          ? {
              title_clean: marker,
              hadeeth_clean: marker,
              explanation_clean: marker,
              words_meanings: '[]',
              reference: marker,
              version: 1,
              current: 1,
            }
          : { hadeeth_ar: marker, ar_version: 1 }),
        tarteeb: 1,
      },
    ],
  });
  return [make('ar'), make('en')];
}
test('ADAPTER synthetic: all source fields translations explanations benefits and metadata remain exact', () => {
  const rows = syntheticRows(),
    r = adaptHadeethencRows(...rows);
  assert.equal(r.report.envelopeValidation, 'PASS');
  assert.equal(r.report.alignment.exactLinkedTranslations, 1);
  r.dataset.records.forEach((record, i) => {
    assert.equal(record.kind, 'hadith');
    if (record.kind !== 'hadith') return;
    assert.deepEqual(record.sourceContent?.providerFields, rows[i].rows[0]);
    assert.equal(record.sourceContent?.explanation?.exactText, marker);
    assert.equal(
      record.sourceContent?.benefits[0].exactText,
      marker + ' benefit',
    );
    assert.equal(record.sourceContent?.publisher, null);
    assert.equal(record.gradings[0].classification, 'unspecified');
    assert.throws(
      () => requireHadithEvidenceEligibility(record),
      /HADITH_EVIDENCE/,
    );
  });
});
test('ADAPTER synthetic: mismatched Arabic revision or text is preserved and left unlinked', () => {
  const rows = syntheticRows();
  rows[1].rows[0].ar_version = 2;
  const r = adaptHadeethencRows(...rows);
  assert.equal(r.report.alignment.exactLinkedTranslations, 0);
  assert.equal(r.report.alignment.issues[0].reason, 'ARABIC_REVISION_MISMATCH');
  assert.equal(
    r.dataset.records[1].kind === 'hadith' &&
      r.dataset.records[1].sourceContent?.providerFields?.ar_version,
    2,
  );
});
test('ADAPTER synthetic: duplicates invalid categories and missing narrations are rejected', () => {
  for (const mutate of [
    (r: HadeethencRows) => r.rows.push({ ...r.rows[0] }),
    (r: HadeethencRows) => (r.links[0].category_id = 999),
    (r: HadeethencRows) => (r.rows[0].hadeeth = ''),
  ]) {
    const rows = syntheticRows();
    mutate(rows[0]);
    assert.throws(() => adaptHadeethencRows(...rows), /HADEETHENC_/);
  }
});
test('ADAPTER synthetic: embedded executable markup is retained in memory but fails ingestion schema', () => {
  const rows = syntheticRows();
  rows[1].rows[0].explanation = '<script>test</script>';
  assert.equal(
    adaptHadeethencRows(...rows).report.envelopeValidation,
    'UNSAFE_HTML_OR_URI',
  );
});
test('ADAPTER synthetic: provider preparation cannot authorize production ingestion', (t) => {
  const f = setup(t),
    result = adaptHadeethencRows(...syntheticRows());
  const file = 'synthetic-hadeethenc.json';
  writeFileSync(
    path.join(f.paths.incomingRoot, file),
    JSON.stringify(result.dataset),
  );
  assert.throws(() =>
    importDataset(
      f.store,
      f.paths,
      file,
      'hadeethenc',
      result.dataset.datasetVersion,
    ),
  );
  assert.equal(f.store.counts().records, 0);
});
