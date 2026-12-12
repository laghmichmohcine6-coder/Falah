import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { TestContext } from 'node:test';
import { KnowledgeStore } from '../knowledge/core/store.ts';
import { loadRegistry } from '../knowledge/core/registry.ts';
import {
  canonicalChecksum,
  primaryCitation,
} from '../knowledge/core/records.ts';
import {
  sha256,
  stableJson,
  requireCondition,
} from '../knowledge/core/safety.ts';
import {
  reviewSource,
  transitionRecord,
  transitionSource,
} from '../knowledge/core/review.ts';
import type {
  Dataset,
  Gate,
  KnowledgeRecord,
  Registry,
  ReviewState,
  Source,
} from '../knowledge/core/types.ts';

export const marker = '[SYNTHETIC TEST ONLY — NOT RELIGIOUS CONTENT]';
export const fixtureSource = 'fixture-test-source';
export const actor = 'fixture-reviewer-not-a-real-person';
export const gates: Gate[] = [
  'license',
  'source',
  'technical',
  'scholarly',
  'editorial',
  'publication',
];
export function seal(record: KnowledgeRecord): KnowledgeRecord {
  record.canonicalSha256 = canonicalChecksum(record);
  record.citations = [
    primaryCitation(record),
    ...record.citations.filter(
      (citation) =>
        citation.recordId !== record.id ||
        citation.recordVersion !== record.version,
    ),
  ];
  return record;
}
export function fixtureRecords(): KnowledgeRecord[] {
  const base = {
    sourceId: fixtureSource,
    datasetVersion: 'test-1',
    version: 'test-1',
    language: 'ar' as const,
    canonicalSha256: '',
    topics: ['quran'],
    citations: [],
  };
  const surah = seal({
    ...base,
    id: 'fixture-surah-1',
    kind: 'surah',
    surahNumber: 1,
    arabicName: `${marker} سورة تجريبية`,
    transliteration: `${marker} chapter`,
    englishName: null,
    ayahCount: 2,
    numbering: 'fixture-numbering',
  });
  const ayah = seal({
    ...base,
    id: 'fixture-ayah-1',
    kind: 'ayah',
    surahNumber: 1,
    ayahNumber: 1,
    exactArabicText: `${marker} نَصٌّ تجريبي  `,
    script: 'fixture-script',
    numbering: 'fixture-numbering',
  });
  const second = seal({
    ...base,
    id: 'fixture-ayah-2',
    kind: 'ayah',
    surahNumber: 1,
    ayahNumber: 2,
    exactArabicText: `${marker} نص آخر`,
    script: 'fixture-script',
    numbering: 'fixture-numbering',
  });
  const translation = seal({
    ...base,
    id: 'fixture-translation-1',
    kind: 'translation',
    language: 'en',
    ayahId: ayah.id,
    ayahVersion: ayah.version,
    translatedText: `${marker} translation-shaped test data, not a translation of scripture.`,
    translator: `${marker} fictional fixture actor`,
    edition: 'test-edition',
    licenseIdentifier: 'Fixture-Test-Only',
  });
  const hadith = seal({
    ...base,
    id: 'fixture-hadith-1',
    kind: 'hadith',
    collection: `${marker} collection`,
    book: 'fixture-book',
    chapter: null,
    sourceNumber: 'fixture-ref',
    alternativeReferences: [
      {
        scheme: 'fixture-alternative',
        reference: 'fixture-reference',
        sourceId: fixtureSource,
      },
    ],
    arabicText: `${marker} نص غير ديني`,
    englishTranslation: null,
    narrator: null,
    edition: 'test-edition',
    gradings: [
      {
        grade: 'fixture-grade-a',
        authority: `${marker} fictional actor A`,
        sourceId: fixtureSource,
        reference: 'fixture-reference-a',
        notes: null,
      },
      {
        grade: 'fixture-grade-b',
        authority: `${marker} fictional actor B`,
        sourceId: fixtureSource,
        reference: 'fixture-reference-b',
        notes: 'Synthetic documented difference test; no real grading.',
      },
    ],
  });
  const tafsir = seal({
    ...base,
    id: 'fixture-tafsir-1',
    kind: 'tafsir',
    startAyahId: ayah.id,
    startAyahVersion: ayah.version,
    endAyahId: second.id,
    endAyahVersion: second.version,
    workTitle: `${marker} commentary-shaped fixture`,
    author: `${marker} fictional author`,
    publisher: 'fixture-publisher',
    edition: 'test-edition',
    originalExcerpt: `${marker} no scholarly quotation.`,
    pageReference: 'fixture-page-1',
    licenseIdentifier: 'Fixture-Test-Only',
    editorialNotes: ['Not religious content.'],
  });
  const education = seal({
    ...base,
    id: 'fixture-education-1',
    kind: 'education',
    language: 'en',
    title: `${marker} structural example`,
    category: 'seeking-knowledge',
    audience: ['non-muslim', 'new-muslim', 'beginning', 'returning', 'general'],
    difficulty: 'introductory',
    summary: `${marker} not a lesson`,
    mainContent: `${marker} testing content fields only.`,
    learningObjectives: ['Validate structure, not religious claims.'],
    relatedQuran: [ayah.id],
    relatedHadith: [hadith.id],
    author: `${marker} fictional author`,
    reviewer: null,
    reviewDate: null,
    revisionHistory: [
      {
        version: base.version,
        date: '2026-11-26',
        reason: 'Synthetic test version',
        previousRecordId: null,
      },
    ],
    relatedContent: [],
  });
  education.citations.push(primaryCitation(ayah), primaryCitation(hadith));
  return [education, translation, tafsir, hadith, second, surah, ayah];
}
export function fixtureRegistry(
  data: Dataset,
  bytes: Buffer,
  format: 'falah-json-v1' | 'tanzil-pipe-v1' = 'falah-json-v1',
): Registry {
  const registry = loadRegistry();
  const source = structuredClone(registry.sources[0]);
  source.id = fixtureSource;
  source.publisher = 'SYNTHETIC TEST ONLY fictional fixture publisher';
  source.edition = 'test-edition';
  source.language = ['ar', 'en'];
  source.title = `${marker} Source`;
  source.arabicTitle = null;
  source.category = 'fixture';
  source.synthetic = true;
  source.officialWebsite = 'https://fixture.invalid/';
  source.datasetLocation = 'https://fixture.invalid/test';
  source.licenseIdentifier = 'Fixture-Test-Only';
  source.licenseUrl = 'https://fixture.invalid/license';
  source.attribution = marker;
  source.datasetVersion = 'test-1';
  source.state = 'LICENSE_PENDING';
  source.reviews = {};
  source.evidenceIds = ['fixture-observation'];
  for (const permission of Object.values(source.permissions)) {
    permission.status = 'ALLOWED';
    permission.evidenceIds = ['fixture-observation'];
    permission.conditions = ['Fixture-only; never publish.'];
  }
  const surah = data.records.find((r) => r.kind === 'surah');
  source.artifacts = [
    {
      datasetVersion: 'test-1',
      sha256: sha256(bytes),
      byteLength: bytes.length,
      format,
      officialUrl: 'https://fixture.invalid/test',
      acquiredAt: '2026-11-26',
      expectedRecords: data.records.length,
      profile:
        surah?.kind === 'surah'
          ? {
              numbering: 'fixture-numbering',
              script: 'fixture-script',
              coverage: 'partial',
              expectedSurahs: 1,
              expectedAyahs: 2,
              surahAyahCounts: [2],
              evidenceIds: ['fixture-observation'],
              surahs: [
                {
                  number: 1,
                  arabicName: surah.arabicName,
                  transliteration: surah.transliteration,
                  englishName: surah.englishName,
                },
              ],
            }
          : null,
      notices: [{ file: 'fixture-notice.txt', sha256: sha256(marker) }],
    },
  ];
  const evidence: Registry['evidence'] = [
    {
      id: 'fixture-observation',
      kind: 'observation',
      url: 'https://fixture.invalid/',
      checkedAt: '2026-11-26',
      checkedBy: actor,
      summary: marker,
      sourceId: fixtureSource,
      artifactSha256: null,
      recordSha256: null,
    },
  ];
  for (const gate of gates) {
    evidence.push({
      id: `fixture-source-${gate}`,
      kind: gate,
      url: null,
      checkedAt: '2026-11-26',
      checkedBy: actor,
      summary: marker,
      sourceId: fixtureSource,
      artifactSha256: sha256(bytes),
      recordSha256: null,
    });
    for (const record of data.records)
      if (!evidence.some((item) => item.id === `${record.id}-${gate}`))
        evidence.push({
          id: `${record.id}-${gate}`,
          kind: gate,
          url: null,
          checkedAt: '2026-11-26',
          checkedBy: actor,
          summary: marker,
          sourceId: fixtureSource,
          artifactSha256: sha256(bytes),
          recordSha256: sha256(stableJson(record)),
        });
  }
  return {
    schemaVersion: 1,
    sources: [source],
    topics: registry.topics,
    evidence,
    reviewers: [
      {
        id: actor,
        displayName: marker,
        roles: [
          'license_reviewer',
          'source_verifier',
          'technical_reviewer',
          'scholarly_reviewer',
          'editorial_reviewer',
          'publisher',
        ],
        qualificationEvidenceIds: ['fixture-observation'],
      },
    ],
  };
}
export function approveIngestion(store: KnowledgeStore): void {
  reviewSource(
    store,
    fixtureSource,
    'license',
    actor,
    ['fixture-source-license'],
    'Explicit synthetic license decision',
  );
  transitionSource(
    store,
    fixtureSource,
    'LICENSE_VERIFIED',
    actor,
    'Explicit synthetic state transition',
  );
  transitionSource(
    store,
    fixtureSource,
    'CONTENT_REVIEW_PENDING',
    actor,
    'Explicit synthetic state transition',
  );
  for (const gate of ['source', 'technical'] as const)
    reviewSource(
      store,
      fixtureSource,
      gate,
      actor,
      [`fixture-source-${gate}`],
      'Explicit synthetic source decision',
    );
  transitionSource(
    store,
    fixtureSource,
    'APPROVED_FOR_INGESTION',
    actor,
    'Explicit synthetic ingestion approval',
  );
}
export function approveSourcePublication(store: KnowledgeStore): void {
  for (const gate of ['scholarly', 'editorial', 'publication'] as const)
    reviewSource(
      store,
      fixtureSource,
      gate,
      actor,
      [`fixture-source-${gate}`],
      'Explicit synthetic publication decision',
    );
  transitionSource(
    store,
    fixtureSource,
    'APPROVED_FOR_PUBLICATION',
    actor,
    'Explicit synthetic publication approval',
  );
}
export function reviewThrough(
  store: KnowledgeStore,
  record: KnowledgeRecord,
  target: ReviewState = 'PUBLISHED',
): void {
  const states: ReviewState[] = [
    'TECHNICAL_VALIDATION',
    'SOURCE_VERIFICATION',
    'LICENSE_VERIFICATION',
    'SCHOLARLY_REVIEW',
    'EDITORIAL_REVIEW',
    'PUBLICATION_APPROVAL',
    'PUBLISHED',
  ];
  const mapping: Record<string, Gate> = {
    TECHNICAL_VALIDATION: 'technical',
    SOURCE_VERIFICATION: 'source',
    LICENSE_VERIFICATION: 'license',
    SCHOLARLY_REVIEW: 'scholarly',
    EDITORIAL_REVIEW: 'editorial',
    PUBLICATION_APPROVAL: 'publication',
    PUBLISHED: 'publication',
  };
  for (const state of states) {
    transitionRecord(
      store,
      record.id,
      record.version,
      state,
      actor,
      [`${record.id}-${mapping[state]}`],
      'Explicit synthetic review event',
    );
    if (state === target) break;
  }
}
export function setup(
  t: TestContext,
  change?: (data: Dataset) => void,
  options: {
    approve?: boolean;
    format?: 'falah-json-v1' | 'tanzil-pipe-v1';
    text?: string;
    registryChange?: (registry: Registry) => void;
  } = {},
) {
  const testRoot = path.resolve('.local/knowledge-tests');
  mkdirSync(testRoot, { recursive: true });
  const directory = mkdtempSync(path.join(testRoot, 'fixture-'));
  const paths = {
    incomingRoot: path.join(directory, 'incoming'),
    rawRoot: path.join(directory, 'raw'),
    noticeRoot: path.join(directory, 'notices'),
  };
  Object.values(paths).forEach((folder) => mkdirSync(folder));
  const data: Dataset = {
    schemaVersion: 1,
    sourceId: fixtureSource,
    datasetVersion: 'test-1',
    synthetic: true,
    records: fixtureRecords(),
  };
  change?.(data);
  const bytes = Buffer.from(
    options.text ?? JSON.stringify(data, null, 2) + '\n',
  );
  const registry = fixtureRegistry(data, bytes, options.format);
  options.registryChange?.(registry);
  writeFileSync(
    path.join(
      paths.incomingRoot,
      options.format === 'tanzil-pipe-v1' ? 'data.txt' : 'data.json',
    ),
    bytes,
  );
  writeFileSync(path.join(paths.noticeRoot, 'fixture-notice.txt'), marker);
  const file = path.join(directory, 'fixture.sqlite');
  const store = new KnowledgeStore(file, registry, 'fixture');
  t.after(() => {
    store.close();
    requireCondition(
      directory.startsWith(testRoot + path.sep),
      'UNSAFE_TEST_CLEANUP',
    );
    rmSync(directory, { recursive: true, force: true });
  });
  if (options.approve !== false) approveIngestion(store);
  return {
    store,
    registry,
    data,
    bytes,
    file,
    directory,
    paths,
    input: options.format === 'tanzil-pipe-v1' ? 'data.txt' : 'data.json',
    source: () => store.getSource(fixtureSource) as Source,
  };
}
