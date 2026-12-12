import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  existsSync,
} from 'node:fs';
import path from 'node:path';
import { KnowledgeStore } from '../knowledge/core/store.ts';
import { importDataset } from '../knowledge/core/ingest.ts';
import {
  founderConfirmation,
  localPolicy,
  makeLocalDecision,
  requireLocalDecision,
} from '../knowledge/core/local-policy.ts';
import {
  localDevelopmentPlan,
  importLocalTanzil,
  verifyLocalTanzil,
} from '../knowledge/core/local-development.ts';
import {
  publicationExport,
  publicationEligibility,
  assertPublicationGates,
  assertRetrievalGates,
  reviewSource,
  transitionRecord,
} from '../knowledge/core/review.ts';
import { loadRegistry } from '../knowledge/core/registry.ts';
import { sha256 } from '../knowledge/core/safety.ts';
import { setup, fixtureSource, marker } from './knowledge-fixtures.ts';

function localFixture(t: Parameters<typeof setup>[0]) {
  const f = setup(t, undefined, { approve: false });
  const testRoot = path.resolve('.local/knowledge-local-tests');
  mkdirSync(testRoot, { recursive: true });
  const directory = mkdtempSync(path.join(testRoot, 'synthetic-'));
  const localFile = path.join(directory, 'local.sqlite');
  const store = new KnowledgeStore(localFile, f.registry, 'local-development');
  t.after(() => {
    store.close();
    assert.ok(directory.startsWith(testRoot + path.sep));
    rmSync(directory, { recursive: true, force: true });
  });
  const source = store.getSource(fixtureSource)!,
    artifact = source.artifacts[0];
  const decision = makeLocalDecision(
    f.registry,
    source,
    artifact,
    founderConfirmation,
    marker,
    true,
  );
  return {
    ...f,
    store,
    decision,
    localFile,
    localInput: () =>
      importDataset(store, f.paths, f.input, fixtureSource, 'test-1', decision),
  };
}
test('LOCAL synthetic: explicit scoped decision is required without professional review roles', (t) => {
  const f = localFixture(t);
  assert.throws(
    () => importDataset(f.store, f.paths, f.input, fixtureSource, 'test-1'),
    /EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED/,
  );
  assert.throws(
    () =>
      makeLocalDecision(
        f.registry,
        f.store.getSource(fixtureSource)!,
        f.registry.sources[0].artifacts[0],
        '',
        marker,
        true,
      ),
    /EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED/,
  );
  const report = f.localInput().report;
  assert.equal(report.classification, 'LOCAL_DEVELOPMENT');
  assert.equal(f.store.counts().records, 7);
  assert.equal(f.store.getSource(fixtureSource)!.state, 'LICENSE_PENDING');
});
test('LOCAL synthetic: changed decision artifact or policy is rejected', (t) => {
  const f = localFixture(t),
    source = f.store.getSource(fixtureSource)!;
  for (const change of [
    { artifactSha256: '0'.repeat(64) },
    { policySha256: '0'.repeat(64) },
    { registrySha256: '0'.repeat(64) },
  ])
    assert.throws(
      () =>
        requireLocalDecision(f.registry, source, source.artifacts[0], {
          ...f.decision,
          ...change,
        }),
      /LOCAL_DECISION_SCOPE_MISMATCH/,
    );
});
test('LOCAL synthetic: canonical text and source notices remain exact and immutable', (t) => {
  const f = localFixture(t);
  f.localInput();
  for (const record of f.data.records) {
    const saved = f.store.getRecord(record.id, record.version)!;
    assert.equal(saved.record.canonicalSha256, record.canonicalSha256);
    assert.equal(saved.state, 'DRAFT');
  }
  const notice = f.store.db.prepare('SELECT * FROM import_notices').get()!;
  assert.equal(notice.exact_text, marker);
  assert.equal(notice.attribution, marker);
  assert.equal(notice.sha256, sha256(marker));
  assert.throws(
    () => f.store.db.exec("UPDATE import_notices SET exact_text='changed'"),
    /immutable original notice/,
  );
  assert.throws(
    () => f.store.db.exec("UPDATE quran_ayahs SET exact_arabic_text='changed'"),
    /immutable/,
  );
});
test('LOCAL synthetic: public and AI paths reject data even if a state flag is forged', (t) => {
  const f = localFixture(t);
  f.localInput();
  f.store.db.exec("UPDATE records SET review_state='PUBLISHED'");
  const item = f.store.records()[0];
  assert.equal(
    publicationEligibility(f.store, item.record.id, item.record.version)
      .eligible,
    false,
  );
  assert.equal(
    publicationEligibility(
      f.store,
      item.record.id,
      item.record.version,
      'retrieval',
    ).eligible,
    false,
  );
  assert.throws(
    () => publicationExport(f.store),
    /LOCAL_DEVELOPMENT_EXPORT_FORBIDDEN/,
  );
  assert.throws(
    () => publicationExport(f.store, 'retrieval'),
    /LOCAL_DEVELOPMENT_EXPORT_FORBIDDEN/,
  );
  assert.throws(
    () => assertPublicationGates(f.store, item),
    /LOCAL_DEVELOPMENT_NOT_PUBLIC/,
  );
  assert.throws(
    () => assertRetrievalGates(f.store, item),
    /LOCAL_DEVELOPMENT_NOT_AI_ELIGIBLE/,
  );
  assert.throws(
    () =>
      reviewSource(
        f.store,
        fixtureSource,
        'license',
        'any-person',
        [],
        'No professional role claimed',
      ),
    /LOCAL_DEVELOPMENT_CANNOT_PROMOTE/,
  );
  assert.throws(
    () =>
      transitionRecord(
        f.store,
        item.record.id,
        item.record.version,
        'TECHNICAL_VALIDATION',
        'any-person',
        [],
        'No reviewer role claimed',
      ),
    /LOCAL_DEVELOPMENT_CANNOT_PROMOTE/,
  );
});
test('LOCAL synthetic: store classification cannot be changed or reopened as production', (t) => {
  const f = localFixture(t);
  f.localInput();
  assert.throws(
    () => Object.assign(f.store, { mode: 'production' }),
    TypeError,
  );
  assert.throws(
    () =>
      f.store.db.exec(
        "UPDATE store_meta SET value='production' WHERE key='mode'",
      ),
    /immutable store classification/,
  );
  assert.throws(
    () => new KnowledgeStore(f.localFile, loadRegistry(), 'production'),
    /STORE_MODE_MISMATCH/,
  );
});
test('LOCAL synthetic: repeat imports are idempotent and retain one explicit decision receipt', (t) => {
  const f = localFixture(t);
  assert.equal(f.localInput().alreadyImported, false);
  assert.equal(f.localInput().alreadyImported, true);
  assert.equal(f.store.counts().records, 7);
  assert.equal(
    f.store.db
      .prepare('SELECT count(*) n FROM local_development_decisions')
      .get()?.n,
    1,
  );
  assert.equal(
    f.store.db.prepare('SELECT count(*) n FROM import_local_decisions').get()
      ?.n,
    1,
  );
  assert.throws(
    () => f.store.db.exec('DELETE FROM local_development_decisions'),
    /immutable/,
  );
});
test('LOCAL synthetic: failed writes roll back data, notices and decision receipts together', (t) => {
  const f = localFixture(t);
  f.store.db.exec(
    "CREATE TRIGGER fail_local BEFORE INSERT ON quran_surahs BEGIN SELECT RAISE(ABORT,'local rollback test'); END",
  );
  assert.throws(() => f.localInput(), /local rollback test/);
  for (const table of [
    'records',
    'imports',
    'import_notices',
    'local_development_decisions',
    'import_local_decisions',
  ])
    assert.equal(
      f.store.db.prepare(`SELECT count(*) n FROM ${table}`).get()?.n,
      0,
    );
  assert.equal(f.store.db.prepare('PRAGMA foreign_key_check').all().length, 0);
  f.store.db.exec('DROP TRIGGER fail_local');
  assert.equal(f.localInput().report.recordCount, 7);
});
test('LOCAL synthetic: founder decision cannot authorize the production import path', (t) => {
  const f = localFixture(t);
  const standard = new KnowledgeStore(':memory:', f.registry, 'fixture');
  try {
    assert.throws(
      () =>
        importDataset(
          standard,
          f.paths,
          f.input,
          fixtureSource,
          'test-1',
          f.decision,
        ),
      /LOCAL_DECISION_CANNOT_AUTHORIZE_PRODUCTION/,
    );
  } finally {
    standard.close();
  }
});
test(
  'REAL local source policy separates scoped Tanzil copying from unresolved Rowwad attribution',
  {
    skip:
      !existsSync(
        '.local/knowledge/registry-generations/quran-02-2/sources.json',
      ) || !existsSync('knowledge/datasets/incoming/quran-data.xml')
        ? 'Prepared genuine source evidence absent; synthetic development remains independent'
        : false,
  },
  () => {
    const tanzil = localDevelopmentPlan(process.cwd(), 'tanzil-quran');
    assert.equal(tanzil.eligible, true);
    assert.equal(tanzil.source.attribution, localPolicy.attribution);
    assert.equal(tanzil.registry.reviewers.length, 0);
    assert.throws(
      () =>
        importLocalTanzil(
          process.cwd(),
          '',
          'No founder confirmation recorded',
        ),
      /EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED/,
    );
    if (
      !existsSync(
        '.local/knowledge/local-development/tanzil-1-1/founder-decision.json',
      )
    )
      assert.throws(
        () => verifyLocalTanzil(process.cwd()),
        /EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED/,
      );
    const rowwad = localDevelopmentPlan(process.cwd(), 'quranenc-translations');
    assert.equal(rowwad.eligible, false);
    assert.equal(rowwad.source.publisher, null);
    assert.equal(rowwad.artifact.datasetVersion, '1.0.21');
    assert.ok(
      readFileSync('knowledge/datasets/incoming/quranenc-en-list.json').length >
        0,
    );
  },
);
