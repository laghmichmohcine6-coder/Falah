import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import {
  acquiredQuranFiles,
  inspectQuranIntegration,
  verifyAcquiredQuranFiles,
} from '../knowledge/core/quran-integration.ts';
import { loadRegistry, validateRegistry } from '../knowledge/core/registry.ts';
import { sha256, stableJson } from '../knowledge/core/safety.ts';
import {
  validateCitation,
  canonicalChecksum,
} from '../knowledge/core/records.ts';
import { readRowwad } from '../knowledge/core/quranenc.ts';
import { KnowledgeStore } from '../knowledge/core/store.ts';
import { importDataset } from '../knowledge/core/ingest.ts';
import {
  publicationExport,
  reviewSource,
  transitionSource,
} from '../knowledge/core/review.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const incoming = path.join(root, 'knowledge/datasets/incoming');
const available = acquiredQuranFiles.filter((f) =>
  existsSync(path.join(incoming, f.file)),
).length;
const options = {
  skip:
    available === 0
      ? 'Genuine founder-acquired files absent; real corpus NOT TESTED'
      : false,
};
let result: ReturnType<typeof inspectQuranIntegration>;
before(() => {
  if (available > 0 || process.env.FALAH_REQUIRE_REAL_DATA === '1') {
    assert.equal(
      available,
      4,
      'All four real originals are required; partial acquisition cannot be silently skipped',
    );
    result = inspectQuranIntegration(root, loadRegistry());
  }
});
test(
  'REAL: all four original hashes and sizes match the founder-acquired files',
  options,
  () => {
    assert.equal(verifyAcquiredQuranFiles(incoming).length, 4);
    assert.equal(
      result.manifest.files.every((f) => f.founderHashMatch),
      true,
    );
  },
);
test(
  'REAL: XML metadata independently reproduces founder profile and all chapter counts',
  options,
  () => {
    assert.equal(result.manifest.metadata.founderProfileMatches, true);
    assert.equal(result.manifest.metadata.version, '1.0');
    const source = result.proposal.sources.find(
      (s) => s.id === 'tanzil-quran',
    )!;
    const profile = source.artifacts[0].profile!;
    assert.equal(
      profile.surahAyahCounts.reduce((a, b) => a + b, 0),
      6236,
    );
    assert.equal(profile.surahs.length, 114);
  },
);
test(
  'REAL: 6236 Arabic verse fields, diacritics and references remain byte-exact',
  options,
  () => {
    const originals = readFileSync(
      path.join(incoming, 'quran-uthmani.txt'),
      'utf8',
    )
      .split(/\r?\n/)
      .filter((line) => /^\d+\|/.test(line));
    const records = result.arabic.records.filter((r) => r.kind === 'ayah');
    assert.equal(records.length, 6236);
    const refs = new Set<string>();
    originals.forEach((line, i) => {
      const [s, a, text] = line.split('|'),
        record = records[i];
      assert.ok(
        record.surahNumber === Number(s) && record.ayahNumber === Number(a),
        'Arabic reference changed',
      );
      assert.ok(
        record.exactArabicText === text,
        'Canonical Arabic field changed; text intentionally omitted from logs',
      );
      assert.equal(record.canonicalSha256, sha256(text));
      refs.add(`${s}:${a}`);
    });
    assert.equal(refs.size, 6236);
  },
);
test(
  'REAL: Basmala prefix exceptions are exactly 95 and 97, never silently repaired',
  options,
  () => {
    assert.equal(
      result.manifest.tanzil.basmala.chapterOpeningPrefixMatches,
      111,
    );
    assert.deepEqual(result.manifest.tanzil.basmala.variantSurahs, [95, 97]);
    assert.equal(
      result.manifest.tanzil.basmala.tawbahStartsWithFirstAyah,
      false,
    );
    assert.equal(result.manifest.tanzil.basmala.scholarlyReview, 'PENDING');
  },
);
test(
  'REAL: all 28 original copyright-comment lines are retained exactly',
  options,
  () => {
    const original = readFileSync(
      path.join(incoming, 'quran-uthmani.txt'),
      'utf8',
    );
    const comments = Buffer.from(
      (original.match(/^#[^\r\n]*(?:\r?\n|$)/gm) ?? []).join(''),
    );
    assert.equal(result.manifest.tanzil.notice.commentLines, 28);
    assert.equal(sha256(comments), sha256(result.notices[0].bytes));
    assert.equal(result.manifest.tanzil.notice.legalReview, 'PENDING');
  },
);
test(
  'REAL: official Rowwad database has the inspected five-column schema and valid integrity',
  options,
  () => {
    assert.deepEqual(
      result.manifest.rowwad.columns.map((c) => c.name),
      ['id', 'sura', 'aya', 'translation', 'footnotes'],
    );
    assert.equal(result.manifest.rowwad.integrity, 'ok');
    assert.equal(result.manifest.rowwad.foreignKeyErrors, 0);
    assert.equal(result.manifest.rowwad.version, '1.0.21');
    assert.equal(result.manifest.rowwad.versionInDatabase, null);
    assert.equal(
      result.proposal.sources.find((s) => s.id === 'quranenc-translations')!
        .publisher,
      null,
    );
  },
);
test(
  'REAL: all English text, footnotes and original identifiers are preserved without logging quotations',
  options,
  () => {
    const db = new DatabaseSync(path.join(incoming, 'english_rwwad.sqlite'), {
      readOnly: true,
      allowExtension: false,
    });
    try {
      db.exec('PRAGMA trusted_schema=OFF;PRAGMA query_only=ON;');
      const rows = db
        .prepare(
          'SELECT id,sura,aya,translation,footnotes FROM translations ORDER BY sura,aya,id',
        )
        .all();
      rows.forEach((row, i) => {
        const record = result.english.records[i];
        assert.ok(record.kind === 'translation');
        assert.ok(
          record.translatedText === row.translation &&
            record.footnotes === row.footnotes,
          'Source text/notes differ; excerpts intentionally omitted',
        );
        assert.ok(
          record.sourceReference?.recordId === String(row.id) &&
            record.sourceReference.surahNumber === row.sura &&
            record.sourceReference.ayahNumber === row.aya,
          'Provider locator changed',
        );
        assert.equal(record.canonicalSha256, canonicalChecksum(record));
      });
    } finally {
      db.close();
    }
  },
);
test(
  'REAL: every translation aligns and all 2640 markers resolve to preserved notes',
  options,
  () => {
    const report = result.manifest.rowwad;
    assert.equal(report.alignedReferences, 6236);
    assert.equal(report.missing, 0);
    assert.equal(report.duplicates, 0);
    assert.equal(report.emptyTranslations, 0);
    assert.equal(report.unexpectedReferences, 0);
    assert.equal(report.nonemptyFootnotes, 2216);
    assert.equal(report.emptyFootnotes, 4020);
    assert.equal(report.numericTextMarkers, 2640);
    assert.equal(report.numericNoteMarkers, 2640);
    assert.equal(report.markerMismatches, 0);
  },
);
test(
  'REAL: all 18822 citations resolve and forged identifiers are rejected',
  options,
  () => {
    const records = [...result.arabic.records, ...result.english.records];
    const map = new Map(records.map((r) => [`${r.id}@${r.version}`, r]));
    const getRecord = (id: string, version: string) =>
      map.get(`${id}@${version}`);
    const getSource = (id: string) =>
      result.proposal.sources.find((s) => s.id === id);
    for (const record of records)
      for (const citation of record.citations)
        validateCitation(citation, getRecord, getSource);
    assert.equal(result.manifest.prepared.citationsValidated, 18822);
    assert.throws(
      () =>
        validateCitation(
          { ...records[0].citations[0], recordId: 'invented-id' },
          getRecord,
          getSource,
        ),
      /CITATION_TARGET_MISSING/,
    );
  },
);
test(
  'REAL: repeated read-only adapter conversion is deterministic and originals remain unchanged',
  options,
  () => {
    const english = result.proposal.sources.find(
      (s) => s.id === 'quranenc-translations',
    )!;
    const ayahs = result.arabic.records.filter((r) => r.kind === 'ayah');
    const again = readRowwad(
      path.join(incoming, 'english_rwwad.sqlite'),
      readFileSync(path.join(incoming, 'quranenc-en-list.json')),
      ayahs,
      english,
    );
    assert.equal(
      sha256(stableJson(again.dataset)),
      sha256(stableJson(result.english)),
    );
    assert.equal(verifyAcquiredQuranFiles(incoming).length, 4);
  },
);
test(
  'REAL: prepared sources remain unapproved and cannot persist real imports or export content',
  options,
  () => {
    validateRegistry(result.proposal);
    assert.deepEqual(result.proposal.reviewers, []);
    const store = new KnowledgeStore(':memory:', result.proposal);
    try {
      const paths = {
        incomingRoot: incoming,
        rawRoot: path.join(root, 'knowledge/datasets/raw'),
        noticeRoot: path.join(root, 'knowledge/registry/notices'),
      };
      assert.throws(
        () =>
          importDataset(
            store,
            paths,
            'quran-uthmani.txt',
            'tanzil-quran',
            '1.1',
          ),
        /SOURCE_NOT_APPROVED_FOR_INGESTION/,
      );
      assert.throws(
        () =>
          importDataset(
            store,
            paths,
            'english-rwwad-1.0.21.falah.json',
            'quranenc-translations',
            '1.0.21',
          ),
        /SOURCE_EDITION_UNVERIFIED/,
      );
      assert.equal(store.counts().records, 0);
      assert.equal(publicationExport(store).recordCount, 0);
      assert.equal(publicationExport(store, 'retrieval').recordCount, 0);
      assert.equal(
        store.db.prepare('PRAGMA integrity_check').get()?.integrity_check,
        'ok',
      );
      assert.equal(
        store.db.prepare('PRAGMA foreign_key_check').all().length,
        0,
      );
      assert.throws(
        () =>
          reviewSource(
            store,
            'tanzil-quran',
            'license',
            'unassigned-person',
            [],
            'No qualification or decision exists',
          ),
        /UNAUTHORIZED_REVIEWER/,
      );
      assert.throws(
        () =>
          transitionSource(
            store,
            'tanzil-quran',
            'APPROVED_FOR_PUBLICATION',
            'unassigned-person',
            'No publication decision exists',
          ),
        /SOURCE_STATE_SKIP_REJECTED|UNAUTHORIZED_REVIEWER/,
      );
    } finally {
      store.close();
    }
  },
);
