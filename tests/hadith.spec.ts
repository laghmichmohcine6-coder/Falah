import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { setup, fixtureSource, marker, seal } from './knowledge-fixtures.ts';
import type { Dataset, Hadith } from '../knowledge/core/types.ts';
import { importDataset } from '../knowledge/core/ingest.ts';
import {
  validateHadithDataset,
  hadithSummary,
  hadithDevelopmentFlags,
  hadithComponentCitation,
  parseHadithEnvelope,
  requireHadithEvidenceEligibility,
} from '../knowledge/core/hadith.ts';
import {
  primaryCitation,
  validateCitation,
} from '../knowledge/core/records.ts';
import { inspectHadithOriginal } from '../knowledge/core/hadith-inspection.ts';
import { sha256 } from '../knowledge/core/safety.ts';
import { loadRegistry, validateRegistry } from '../knowledge/core/registry.ts';
import type { Source } from '../knowledge/core/types.ts';
import {
  publicationEligibility,
  publicationExport,
  assertRetrievalGates,
} from '../knowledge/core/review.ts';
import { KnowledgeStore } from '../knowledge/core/store.ts';
import {
  makeLocalDecision,
  founderConfirmation,
} from '../knowledge/core/local-policy.ts';

function bilingual(data: Dataset) {
  const original = data.records.find((r) => r.kind === 'hadith') as Hadith;
  const make = (language: 'ar' | 'en'): Hadith => ({
    ...structuredClone(original),
    id: `fixture-hadith-${language}`,
    language,
    citations: [],
    collection: null,
    book: null,
    sourceNumber: null,
    narrator: null,
    arabicText: language === 'ar' ? `${marker} نص اختبار غير ديني` : null,
    englishTranslation:
      language === 'en' ? `${marker} English placeholder; no narration` : null,
    gradings: [
      {
        grade: `${marker} source-specific grade not interpreted`,
        authority: null,
        sourceId: fixtureSource,
        reference: null,
        notes: null,
        language,
        classification: 'unspecified',
        classificationReference: null,
      },
    ],
    sourceContent: {
      namespace: 'fixture-provider',
      providerId: 'provider-7',
      sourceUrl: `https://fixture.invalid/${language}/7`,
      originalHadith:
        language === 'en'
          ? { recordId: 'fixture-hadith-ar', version: 'test-1' }
          : null,
      translator: null,
      publisher: null,
      attribution: null,
      explanation: {
        exactText: `${marker} distinct ${language} explanation placeholder`,
        authority: null,
        sourceUrl: 'https://fixture.invalid/explanation',
      },
      benefits: [
        {
          ordinal: 1,
          exactText: `${marker} first benefit placeholder`,
          sourceUrl: 'https://fixture.invalid/benefit/1',
        },
      ],
      categoryIds: ['cat-1'],
      relatedReferences: [
        {
          providerId: 'not-acquired-9',
          sourceUrl: 'https://fixture.invalid/9',
        },
      ],
    },
  });
  const ar = make('ar'),
    en = make('en');
  seal(ar);
  seal(en);
  en.citations.push(primaryCitation(ar));
  data.records = [ar, en];
  data.hadithCategories = (['ar', 'en'] as const).map((language) => ({
    id: 'cat-1',
    parentId: null,
    language,
    exactTitle: `${marker} ${language} category`,
    sourceId: fixtureSource,
    datasetVersion: 'test-1',
    sourceUrl: 'https://fixture.invalid/category/1',
  }));
}
function fixture(
  t: Parameters<typeof setup>[0],
  change?: (d: Dataset) => void,
) {
  return setup(t, (d) => {
    bilingual(d);
    change?.(d);
  });
}
const ingest = (f: ReturnType<typeof fixture>) =>
  importDataset(f.store, f.paths, f.input, fixtureSource, 'test-1');
test('HADITH synthetic: bilingual source-bound records preserve null references and exact separate text', (t) => {
  const f = fixture(t);
  ingest(f);
  assert.equal(f.store.counts().hadith, 2);
  const ar = f.store.getRecord('fixture-hadith-ar', 'test-1')!.record as Hadith;
  const en = f.store.getRecord('fixture-hadith-en', 'test-1')!.record as Hadith;
  assert.equal(ar.englishTranslation, null);
  assert.equal(en.arabicText, null);
  assert.equal(ar.arabicText, (f.data.records[0] as Hadith).arabicText);
  assert.equal(
    en.englishTranslation,
    (f.data.records[1] as Hadith).englishTranslation,
  );
  assert.equal(ar.collection, null);
  assert.equal(ar.sourceNumber, null);
  assert.equal(ar.gradings[0].authority, null);
});
test('HADITH synthetic: explanations benefits order and original categories survive transactional storage', (t) => {
  const f = fixture(t);
  ingest(f);
  const ar = f.store.getRecord('fixture-hadith-ar', 'test-1')!.record as Hadith;
  assert.equal(
    ar.sourceContent!.explanation!.exactText,
    (f.data.records[0] as Hadith).sourceContent!.explanation!.exactText,
  );
  assert.equal(ar.sourceContent!.benefits[0].ordinal, 1);
  assert.equal(
    f.store.db.prepare('SELECT count(*) n FROM hadith_source_categories').get()
      ?.n,
    2,
  );
  assert.equal(
    f.store.db.prepare('SELECT count(*) n FROM hadith_category_links').get()?.n,
    2,
  );
  assert.throws(
    () =>
      f.store.db.exec(
        "UPDATE hadith_source_categories SET exact_title='changed'",
      ),
    /immutable/,
  );
});
test('HADITH synthetic: raw grading language and unresolved metadata are never inferred', (t) => {
  const f = fixture(t);
  ingest(f);
  const grade = f.store.db
    .prepare(
      'SELECT grade,authority,reference,language,classification FROM hadith_gradings WHERE record_id=?',
    )
    .get('fixture-hadith-ar')!;
  assert.equal(grade.authority, null);
  assert.equal(grade.reference, null);
  assert.equal(grade.language, 'ar');
  assert.equal(grade.classification, 'unspecified');
  assert.ok(
    f.store
      .getRecord('fixture-hadith-ar', 'test-1')!
      .riskFlags.includes('HADITH_GRADING_UNRESOLVED'),
  );
});
test('HADITH synthetic: wrong provider alignment and fabricated Arabic citation are rejected', (t) => {
  const f = fixture(t, (d) => {
    (d.records[1] as Hadith).sourceContent!.providerId = 'different-8';
    seal(d.records[1]);
  });
  assert.throws(() => ingest(f), /HADITH_TRANSLATION_ALIGNMENT_INVALID/);
  assert.equal(f.store.counts().records, 0);
});
test('HADITH synthetic: missing English stays missing and an unpaired translation is quarantined', (t) => {
  const f = fixture(t, (d) => {
    (d.records[1] as Hadith).sourceContent!.originalHadith = null;
  });
  ingest(f);
  assert.ok(
    f.store
      .getRecord('fixture-hadith-en', 'test-1')!
      .riskFlags.includes('HADITH_TRANSLATION_UNALIGNED'),
  );
  const onlyAr = structuredClone(f.data);
  onlyAr.records = onlyAr.records.slice(0, 1);
  assert.equal(hadithSummary(onlyAr).english, 0);
  assert.equal(onlyAr.records.length, 1);
});
test('HADITH synthetic: duplicate provider references cannot hide behind different internal IDs', (t) => {
  const f = fixture(t, (d) => {
    const duplicate = structuredClone(d.records[0]);
    duplicate.id = 'fixture-other-id';
    seal(duplicate);
    d.records.push(duplicate);
  });
  assert.throws(() => ingest(f), /DUPLICATE_HADITH_PROVIDER_IDENTIFIER/);
});
test('HADITH synthetic: category cycles missing parents and absent category links fail closed', (t) => {
  const f = fixture(t);
  for (const transform of [
    (d: Dataset) => {
      d.hadithCategories![0].parentId = 'missing';
    },
    (d: Dataset) => {
      d.hadithCategories![0].parentId = 'cat-1';
    },
    (d: Dataset) => {
      (d.records[0] as Hadith).sourceContent!.categoryIds = ['unknown'];
    },
  ]) {
    const data = structuredClone(f.data);
    transform(data);
    assert.throws(() => validateHadithDataset(data), /HADITH_CATEGORY/);
  }
});
test('HADITH synthetic: explanation and benefit citations cannot masquerade as original Hadith quotations', (t) => {
  const f = fixture(t),
    ar = f.data.records[0] as Hadith;
  const get = (id: string, version: string) =>
    f.data.records.find((r) => r.id === id && r.version === version);
  const source = (id: string) => f.registry.sources.find((s) => s.id === id);
  const cite = hadithComponentCitation(ar, 'explanation');
  cite.exactExcerpt = ar.sourceContent!.explanation!.exactText;
  assert.doesNotThrow(() => validateCitation(cite, get, source));
  const wrong = { ...cite, component: 'hadith' as const };
  assert.throws(
    () => validateCitation(wrong, get, source),
    /CITATION_LOCATOR_MISMATCH/,
  );
  const benefit = hadithComponentCitation(ar, 'benefit', 1);
  assert.doesNotThrow(() => validateCitation(benefit, get, source));
  assert.throws(
    () =>
      validateCitation(hadithComponentCitation(ar, 'benefit', 99), get, source),
    /CITATION_COMPONENT_MISSING/,
  );
});
test('HADITH synthetic: weak fabricated disputed and unspecified grades remain ineligible for evidence', (t) => {
  const f = fixture(t),
    ar = f.data.records[0] as Hadith;
  const documented = structuredClone(ar);
  documented.collection = `${marker} collection`;
  documented.sourceNumber = 'fixture-7';
  Object.assign(documented.gradings[0], {
    authority: `${marker} authority`,
    reference: `${marker} reference`,
    classification: 'sahih',
    classificationReference: `${marker} class reference`,
  });
  assert.doesNotThrow(() => requireHadithEvidenceEligibility(documented));
  for (const classification of [
    'weak',
    'fabricated',
    'disputed',
    'unspecified',
    'other',
  ] as const) {
    const record = structuredClone(documented);
    record.gradings[0].classification = classification;
    assert.throws(
      () => requireHadithEvidenceEligibility(record),
      /HADITH_EVIDENCE_NOT_ELIGIBLE/,
    );
    assert.ok(hadithDevelopmentFlags(record).length > 0);
  }
  ingest(f);
  assert.throws(
    () => assertRetrievalGates(f.store, f.store.getRecord(ar.id, ar.version)!),
    /HADITH_EVIDENCE_NOT_ELIGIBLE/,
  );
});
test('HADITH synthetic: schema rejects malformed input HTML and invalid UTF-8', (t) => {
  const f = fixture(t);
  assert.throws(() => parseHadithEnvelope(Buffer.from([0xff])), /INVALID_UTF8/);
  assert.throws(
    () => parseHadithEnvelope(Buffer.from('{"records":[]}')),
    /SCHEMA_INVALID/,
  );
  const data = structuredClone(f.data);
  (data.records[0] as Hadith).sourceContent!.explanation!.exactText =
    '<script>test</script>';
  assert.throws(
    () => parseHadithEnvelope(Buffer.from(JSON.stringify(data))),
    /UNSAFE_HTML_OR_URI/,
  );
});
test('HADITH synthetic: idempotency integrity and late rollback include category relationships', (t) => {
  const f = fixture(t);
  f.store.db.exec(
    "CREATE TRIGGER fail_hadith_link BEFORE INSERT ON hadith_category_links BEGIN SELECT RAISE(ABORT,'intentional hadith rollback'); END",
  );
  assert.throws(() => ingest(f), /intentional hadith rollback/);
  for (const table of [
    'records',
    'imports',
    'hadith',
    'hadith_gradings',
    'hadith_source_categories',
    'hadith_category_links',
  ])
    assert.equal(
      f.store.db.prepare(`SELECT count(*) n FROM ${table}`).get()?.n,
      0,
    );
  f.store.db.exec('DROP TRIGGER fail_hadith_link');
  assert.equal(ingest(f).alreadyImported, false);
  assert.equal(ingest(f).alreadyImported, true);
  assert.equal(
    f.store.db.prepare('PRAGMA integrity_check').get()?.integrity_check,
    'ok',
  );
  assert.equal(f.store.db.prepare('PRAGMA foreign_key_check').all().length, 0);
});
test('HADITH synthetic: local-development data cannot enter public or AI paths', (t) => {
  const f = fixture(t),
    store = new KnowledgeStore(':memory:', f.registry, 'local-development');
  try {
    const source = store.getSource(fixtureSource)!;
    const decision = makeLocalDecision(
      f.registry,
      source,
      source.artifacts[0],
      founderConfirmation,
      marker,
      true,
    );
    importDataset(store, f.paths, f.input, fixtureSource, 'test-1', decision);
    assert.equal(
      publicationEligibility(store, 'fixture-hadith-ar', 'test-1').eligible,
      false,
    );
    assert.throws(
      () => publicationExport(store),
      /LOCAL_DEVELOPMENT_EXPORT_FORBIDDEN/,
    );
    assert.throws(
      () =>
        assertRetrievalGates(
          store,
          store.getRecord('fixture-hadith-ar', 'test-1')!,
        ),
      /LOCAL_DEVELOPMENT_NOT_AI_ELIGIBLE/,
    );
  } finally {
    store.close();
  }
});
test('HADITH synthetic: original-file inspection is read-only and makes no provider-schema claim', (t) => {
  const f = fixture(t),
    file = path.join(f.directory, 'synthetic-provider.sqlite');
  const db = new DatabaseSync(file);
  db.exec(
    'CREATE TABLE synthetic_unknown_provider(id INTEGER PRIMARY KEY,payload TEXT)',
  );
  db.close();
  const before = sha256(readFileSync(file)),
    result = inspectHadithOriginal(file);
  assert.equal(result.sha256, before);
  assert.equal(result.adapterVerified, false);
  assert.equal(result.hadithCount, null);
  assert.equal(sha256(readFileSync(file)), before);
  const bad = path.join(f.directory, 'synthetic-executable.sqlite');
  writeFileSync(bad, 'MZ SYNTHETIC TEST ONLY');
  assert.throws(
    () => inspectHadithOriginal(bad),
    /HADITH_ORIGINAL_FORMAT_UNSUPPORTED/,
  );
});
test('HADITH synthetic: source URLs must belong to a registered official source', (t) => {
  const f = fixture(t, (d) => {
    (d.records[0] as Hadith).sourceContent!.sourceUrl =
      'https://unregistered.invalid/7';
    seal(d.records[0]);
    d.records[1].citations = [
      primaryCitation(d.records[1]),
      primaryCitation(d.records[0]),
    ];
  });
  assert.throws(() => ingest(f), /HADITH_SOURCE_URL_UNREGISTERED/);
});
test('HADITH synthetic: documented grading differences remain separate and disputed evidence stays quarantined', (t) => {
  const f = fixture(t, (d) => {
    const record = d.records[0] as Hadith;
    record.gradings = [
      {
        grade: `${marker} classification A`,
        authority: `${marker} authority A`,
        sourceId: fixtureSource,
        reference: `${marker} reference A`,
        notes: null,
        language: 'ar',
        classification: 'sahih',
        classificationReference: `${marker} source class A`,
      },
      {
        grade: `${marker} classification B`,
        authority: `${marker} authority B`,
        sourceId: fixtureSource,
        reference: `${marker} reference B`,
        notes: null,
        language: 'ar',
        classification: 'disputed',
        classificationReference: `${marker} source class B`,
      },
    ];
    seal(record);
    d.records[1].citations = [
      primaryCitation(d.records[1]),
      primaryCitation(record),
    ];
  });
  ingest(f);
  const record = f.store.getRecord('fixture-hadith-ar', 'test-1')!
    .record as Hadith;
  assert.equal(record.gradings.length, 2);
  assert.notEqual(record.gradings[0].authority, record.gradings[1].authority);
  assert.ok(
    hadithDevelopmentFlags(record).includes(
      'HADITH_WEAK_FABRICATED_OR_DISPUTED',
    ),
  );
});
test('HADITH synthetic: migration 005 preserves legacy text references and gradings without touching existing stores', (t) => {
  const f = setup(t),
    legacy = f.data.records.find((r) => r.kind === 'hadith') as Hadith;
  const db = new DatabaseSync(':memory:', {
    enableForeignKeyConstraints: true,
  });
  try {
    for (const name of [
      '001_initial.sql',
      '002_immutable_subtypes.sql',
      '003_translation_notes.sql',
      '004_local_development.sql',
    ])
      db.exec(readFileSync(path.join('knowledge/migrations', name), 'utf8'));
    const source = f.registry.sources[0],
      payload = JSON.stringify(legacy);
    db.prepare('INSERT INTO sources VALUES(?,?,?,?)').run(
      fixtureSource,
      'fixture-hash',
      source.state,
      JSON.stringify(source),
    );
    db.prepare('INSERT INTO imports VALUES(?,?,?,?,?,?)').run(
      'fixture-import',
      fixtureSource,
      'test-1',
      'fixture-sha',
      'fixture-file',
      '{}',
    );
    db.prepare(
      'INSERT INTO records(id,version,source_id,dataset_version,kind,language,payload,payload_sha256,canonical_sha256,natural_key,import_id,risk_flags) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
    ).run(
      legacy.id,
      legacy.version,
      fixtureSource,
      'test-1',
      'hadith',
      'ar',
      payload,
      sha256(payload),
      legacy.canonicalSha256,
      'fixture-natural',
      'fixture-import',
      '[]',
    );
    db.prepare('INSERT INTO hadith VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(
      legacy.id,
      legacy.version,
      legacy.collection,
      legacy.book,
      legacy.chapter,
      legacy.sourceNumber,
      '[]',
      legacy.arabicText,
      legacy.englishTranslation,
      legacy.narrator,
      legacy.edition,
    );
    legacy.gradings.forEach((g, i) =>
      db
        .prepare('INSERT INTO hadith_gradings VALUES(?,?,?,?,?,?,?,?)')
        .run(
          legacy.id,
          legacy.version,
          i,
          g.grade,
          g.authority,
          fixtureSource,
          g.reference,
          g.notes,
        ),
    );
    db.exec('BEGIN');
    db.exec(
      readFileSync(
        'knowledge/migrations/005_hadith_source_content.sql',
        'utf8',
      ),
    );
    db.exec('COMMIT');
    const row = db
      .prepare(
        'SELECT arabic_text,english_translation,collection,source_number FROM hadith',
      )
      .get()!;
    assert.equal(row.arabic_text, legacy.arabicText);
    assert.equal(row.english_translation, legacy.englishTranslation);
    assert.equal(row.collection, legacy.collection);
    assert.equal(row.source_number, legacy.sourceNumber);
    assert.equal(
      db.prepare('SELECT count(*) n FROM hadith_gradings').get()?.n,
      legacy.gradings.length,
    );
    assert.equal(
      db.prepare('SELECT payload_sha256 FROM records').get()?.payload_sha256,
      sha256(payload),
    );
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0);
    assert.throws(
      () => db.exec("UPDATE hadith SET arabic_text='changed'"),
      /immutable/,
    );
  } finally {
    db.close();
  }
});
test('HADITH candidate metadata: source remains unapproved and editorial topics reuse existing IDs', () => {
  const registry = loadRegistry();
  const source = JSON.parse(
    readFileSync('knowledge/registry/candidates/hadeethenc.json', 'utf8'),
  ) as Source;
  assert.doesNotThrow(() =>
    validateRegistry({ ...registry, sources: [...registry.sources, source] }),
  );
  assert.equal(source.state, 'LICENSE_PENDING');
  assert.equal(source.publisher, null);
  assert.equal(source.datasetVersion, null);
  assert.equal(source.artifacts.length, 0);
  assert.equal(Object.keys(source.reviews).length, 0);
  assert.equal(source.permissions.ai.status, 'UNKNOWN');
  assert.equal(source.permissions.retrieval.status, 'UNKNOWN');
  const proposals = JSON.parse(
    readFileSync(
      'knowledge/registry/evidence/hadith-topic-proposals.json',
      'utf8',
    ),
  ) as {
    status: string;
    mappings: { proposedFalahTopicId: string; sourceCategoryId: null }[];
  };
  assert.equal(
    proposals.status,
    'DEVELOPMENT_ONLY_UNREVIEWED_EDITORIAL_NAVIGATION',
  );
  const topics = new Set(registry.topics.map((topic) => topic.id));
  assert.equal(proposals.mappings.length, 21);
  assert.ok(
    proposals.mappings.every(
      (m) => topics.has(m.proposedFalahTopicId) && m.sourceCategoryId === null,
    ),
  );
});
