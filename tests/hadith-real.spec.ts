import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { inspectHadithDirectory } from '../knowledge/core/hadith-inspection.ts';
import { inspectHadeethencPair } from '../knowledge/core/hadeethenc.ts';
import { sha256, stableJson } from '../knowledge/core/safety.ts';
import { requireHadithEvidenceEligibility } from '../knowledge/core/hadith.ts';
import { loadRegistry } from '../knowledge/core/registry.ts';
import type { Source } from '../knowledge/core/types.ts';
import { KnowledgeStore } from '../knowledge/core/store.ts';
import { importDataset } from '../knowledge/core/ingest.ts';
import {
  assertRetrievalGates,
  publicationExport,
} from '../knowledge/core/review.ts';

const incoming = path.resolve('knowledge/datasets/incoming');
const files = [
  'hadeethenc/ar/ar.sqlite.zip',
  'hadeethenc/en/en.sqlite.zip',
  'hadeethenc/ar/ar.sqlite',
  'hadeethenc/en/en.sqlite',
];
const hashes = [
  '1d5a2b5e89c07903550883af37a29f720e291eb8ca1ab28121bb0e7437fb6c70',
  'd428fb67eabbce2fd9ad2dbe8f45d55241ba26441aa06d3d716220ca30bb0a2b',
  '0eaec8283524c4d2bf9fb8cf1d0c0a77c753d472ac962cb51413a2c3cd8da70a',
  '20e794ba8a0549dee3e08f3ab96dcd80b467e681ab165839faee3b30dfd9cabb',
];
test(
  'GENUINE HadeethEnc: pinned originals and actual bilingual SQLite datasets',
  {
    skip: files.every((f) => existsSync(path.join(incoming, f)))
      ? false
      : 'Official originals not supplied; no genuine-source result claimed',
  },
  async (t) => {
    const quran = path.resolve(
      '.local/knowledge/local-development/tanzil-1-1/knowledge.sqlite',
    );
    const originals = [
      ...files.map((f) => path.join(incoming, f)),
      ...(existsSync(quran) ? [quran] : []),
    ];
    const snapshot = (file: string) => ({
      hash: sha256(readFileSync(file)),
      bytes: statSync(file).size,
      mtime: statSync(file).mtimeMs,
    });
    const before = originals.map(snapshot);
    await t.test(
      'all four actual hashes match and both extracted files match bounded ZIP entries',
      () => {
        files.forEach((f, i) =>
          assert.equal(sha256(readFileSync(path.join(incoming, f))), hashes[i]),
        );
        for (const lang of ['ar', 'en'])
          assert.equal(
            inspectHadithDirectory(incoming, `hadeethenc/${lang}`)
              .archiveDatabaseBytesMatch,
            true,
          );
      },
    );
    const mapped = inspectHadeethencPair(
      path.join(incoming, files[2]),
      path.join(incoming, files[3]),
    );
    await t.test(
      'actual content category and benefit counts are classified without fabricated release metadata',
      () => {
        assert.equal(mapped.dataset.records.length, 5910);
        assert.equal(mapped.report.coverage.ar.hadithRecords, 3582);
        assert.equal(mapped.report.coverage.en.hadithRecords, 2328);
        assert.equal(mapped.report.coverage.ar.explanations, 3582);
        assert.equal(mapped.report.coverage.en.explanations, 2328);
        assert.equal(mapped.report.coverage.ar.benefits, 16060);
        assert.equal(mapped.report.coverage.en.benefits, 3652);
        assert.equal(mapped.report.coverage.ar.categories, 493);
        assert.equal(mapped.report.coverage.en.categories, 452);
        assert.equal(mapped.report.envelopeValidation, 'PASS');
        assert.equal(mapped.report.publishedDatasetVersion, null);
        assert.equal(mapped.report.publisher, null);
        assert.equal(mapped.report.citationsValidated, 39768);
      },
    );
    await t.test(
      'actual identifiers align and both discrepancies remain unlinked and preserved',
      () => {
        assert.equal(mapped.report.alignment.exactLinkedTranslations, 2326);
        assert.equal(mapped.report.alignment.missingEnglishTranslations, 1254);
        assert.equal(mapped.report.alignment.unresolvedEnglishRecords, 2);
        assert.deepEqual(
          [...new Set(mapped.report.alignment.issues.map((i) => i.providerId))],
          ['5457', '65065'],
        );
        for (const id of ['5457', '65065']) {
          const r = mapped.dataset.records.find(
            (r) => r.id === `hadeethenc-en-${id}`,
          );
          assert.equal(
            r?.kind === 'hadith' && r.sourceContent?.originalHadith,
            null,
          );
        }
      },
    );
    await t.test('lossless envelope size is reported without weakening the existing import limit', () => {
      assert.equal(mapped.report.envelopeByteLength, 65464933);
      assert.equal(mapped.report.ingestionEnvelopeByteLimit, 32 * 1024 * 1024);
      assert.equal(mapped.report.ingestionEnvelopeWithinByteLimit, false);
    });
    await t.test(
      'every source field narration translation explanation grade and ordered benefit remains exact',
      () => {
        for (const lang of ['ar', 'en']) {
          const file = path.join(incoming, `hadeethenc/${lang}/${lang}.sqlite`);
          const db = new DatabaseSync(file, {
            readOnly: true,
            allowExtension: false,
          });
          try {
            db.exec('PRAGMA trusted_schema=OFF;PRAGMA query_only=ON;');
            const rows = db
              .prepare('SELECT * FROM hadeeths ORDER BY rowid')
              .all();
            const records = new Map(
              mapped.dataset.records
                .filter((r) => r.language === lang)
                .map((r) => [r.sourceContent?.providerId, r]),
            );
            for (const row of rows) {
              const record = records.get(String(row.id))!;
              // Hash-only assertions keep corpus text out of failing-test diagnostics.
              assert.equal(
                sha256(stableJson(record.sourceContent?.providerFields)),
                sha256(stableJson(row)),
              );
              assert.equal(
                sha256(
                  (lang === 'ar'
                    ? record.arabicText
                    : record.englishTranslation)!,
                ),
                sha256(String(row.hadeeth)),
              );
              assert.equal(
                sha256(record.sourceContent!.explanation!.exactText),
                sha256(String(row.explanation)),
              );
              assert.equal(
                sha256(record.gradings[0].grade),
                sha256(String(row.grade)),
              );
              const hints = row.hints ? JSON.parse(String(row.hints)) : [];
              assert.equal(
                sha256(
                  stableJson(
                    record.sourceContent!.benefits.map((b) => b.exactText),
                  ),
                ),
                sha256(stableJson(hints)),
              );
              assert.throws(
                () => requireHadithEvidenceEligibility(record),
                /HADITH_EVIDENCE_NOT_ELIGIBLE/,
              );
            }
          } finally {
            db.close();
          }
        }
      },
    );
    await t.test(
      'real unapproved source cannot authorize import publication or AI retrieval',
      () => {
        const registry = loadRegistry(path.resolve('knowledge/registry'));
        const source = JSON.parse(
          readFileSync('knowledge/registry/candidates/hadeethenc.json', 'utf8'),
        ) as Source;
        registry.sources.push(source);
        const production = new KnowledgeStore(
          ':memory:',
          registry,
          'production',
        );
        const local = new KnowledgeStore(
          ':memory:',
          registry,
          'local-development',
        );
        try {
          const paths = {
            incomingRoot: incoming,
            rawRoot: '.local/unused-raw',
            noticeRoot: '.local/unused-notices',
          };
          for (const store of [production, local]) {
            assert.throws(() =>
              importDataset(
                store,
                paths,
                'not-created.json',
                source.id,
                mapped.dataset.datasetVersion,
              ),
            );
            assert.equal(store.counts().records, 0);
          }
          assert.throws(() => publicationExport(local));
          const record = mapped.dataset.records[0];
          assert.throws(() =>
            assertRetrievalGates(local, {
              record,
              hash: sha256(stableJson(record)),
              state: 'DRAFT',
              riskFlags: [],
              importId: 'not-imported',
            }),
          );
        } finally {
          production.close();
          local.close();
        }
      },
    );
    await t.test(
      'original files and existing Quran database bytes and timestamps remain untouched',
      () => {
        originals.forEach((f, i) => assert.deepEqual(snapshot(f), before[i]));
      },
    );
  },
);
