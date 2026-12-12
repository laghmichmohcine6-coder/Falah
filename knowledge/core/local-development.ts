import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { loadRegistry, validateRegistry } from './registry.ts';
import { KnowledgeStore } from './store.ts';
import { importDataset } from './ingest.ts';
import { parseTanzil } from './ingest.ts';
import { publicationExport, assertRetrievalGates } from './review.ts';
import {
  founderConfirmation,
  localPolicy,
  localPolicySha256,
  makeLocalDecision,
  requireLocalDecision,
} from './local-policy.ts';
import type { LocalDevelopmentDecision } from './local-policy.ts';
import {
  decodeUtf8,
  parseJson,
  readBounded,
  requireCondition,
  safeFile,
  sha256,
  stableJson,
} from './safety.ts';

export function localDevelopmentPlan(root: string, sourceId: string) {
  requireCondition(
    ['tanzil-quran', 'quranenc-translations'].includes(sourceId),
    'UNASSESSED_LOCAL_SOURCE',
  );
  const prepared = path.join(
    root,
    '.local/knowledge/registry-generations/quran-02-2',
  );
  for (const name of ['sources', 'evidence', 'reviewers', 'topics'])
    safeFile(prepared, `${name}.json`, ['.json']);
  const registry = loadRegistry(prepared),
    source = registry.sources.find((s) => s.id === sourceId)!;
  requireCondition(source, 'UNKNOWN_SOURCE');
  if (sourceId === 'quranenc-translations')
    return {
      eligible: false as const,
      sourceId,
      reason:
        'Publisher attribution and scope of private offline processing under the conditional terms remain unresolved; no local import decision offered.',
      registry,
      source,
      artifact: source.artifacts[0],
      metadataNotice: Buffer.alloc(0),
      metadataNoticeFile: '',
    };
  requireCondition(
    registry.reviewers.length === 0 &&
      source.state === 'LICENSE_PENDING' &&
      Object.keys(source.reviews).length === 0,
    'LOCAL_PLAN_MUST_NOT_REUSE_PROFESSIONAL_APPROVALS',
  );
  const artifact = source.artifacts.find((a) => a.datasetVersion === '1.1')!;
  requireCondition(
    artifact &&
      artifact.sha256 ===
        '7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326',
    'LOCAL_ARTIFACT_NOT_ASSESSED',
  );
  const xml = readBounded(
    safeFile(path.join(root, 'knowledge/datasets/incoming'), 'quran-data.xml', [
      '.xml',
    ]),
  );
  requireCondition(
    sha256(xml) ===
      '8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a',
    'LOCAL_METADATA_CHANGED',
  );
  const header = decodeUtf8(xml)
    .split(/\r?\n/)
    .find((line) => line.startsWith('<quran '));
  requireCondition(header, 'METADATA_NOTICE_MISSING');
  const metadataNoticeFile = 'tanzil-metadata-1.0-local-custody.txt';
  const metadataNotice = Buffer.from(
    `Source metadata header retained verbatim:\n${header}\nSource: https://tanzil.net/docs/Quran_Metadata\nOriginal quran-data.xml is preserved in full. The supplied cc-by declaration is not assigned an invented license version.\n`,
  );
  source.attribution = localPolicy.attribution;
  artifact.notices.push({
    file: metadataNoticeFile,
    sha256: sha256(metadataNotice),
  });
  validateRegistry(registry);
  return {
    eligible: true as const,
    sourceId,
    registry,
    source,
    artifact,
    metadataNotice,
    metadataNoticeFile,
    policy: localPolicy,
    policySha256: localPolicySha256,
    decision:
      'Explicit founder authorization of private unchanged SQLite storage and technical integrity/idempotency/rollback checks only; no professional or scholarly approval.',
  };
}

function privateDirectory(root: string, relative: string): string {
  let current = root;
  for (const part of relative.split('/')) {
    requireCondition(
      part && part !== '.' && part !== '..' && !part.includes(':'),
      'UNSAFE_LOCAL_PATH',
    );
    current = path.join(current, part);
    if (!existsSync(current)) mkdirSync(current);
    requireCondition(
      !lstatSync(current).isSymbolicLink() && lstatSync(current).isDirectory(),
      'UNSAFE_LOCAL_PATH',
    );
  }
  return current;
}
function immutableWrite(file: string, bytes: Uint8Array): void {
  if (existsSync(file))
    requireCondition(
      !lstatSync(file).isSymbolicLink() &&
        sha256(readFileSync(file)) === sha256(bytes),
      'LOCAL_CUSTODY_FILE_CONFLICT',
    );
  else writeFileSync(file, bytes, { flag: 'wx' });
}
export function importLocalTanzil(
  root: string,
  confirmation: string,
  basis: string,
) {
  // No database or decision receipt is created before the explicit scoped confirmation.
  requireCondition(
    confirmation === founderConfirmation && basis.trim().length >= 12,
    'EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED',
  );
  const plan = localDevelopmentPlan(root, 'tanzil-quran');
  requireCondition(plan.eligible, 'SOURCE_NOT_ELIGIBLE_FOR_LOCAL_DEVELOPMENT');
  const folder = privateDirectory(
    root,
    '.local/knowledge/local-development/tanzil-1-1',
  );
  const decisionFile = path.join(folder, 'founder-decision.json');
  const decision = existsSync(decisionFile)
    ? (parseJson(
        decodeUtf8(
          readBounded(safeFile(folder, 'founder-decision.json', ['.json'])),
        ),
      ) as LocalDevelopmentDecision)
    : makeLocalDecision(
        plan.registry,
        plan.source,
        plan.artifact,
        confirmation,
        basis,
      );
  requireLocalDecision(plan.registry, plan.source, plan.artifact, decision);
  immutableWrite(
    decisionFile,
    Buffer.from(JSON.stringify(decision, null, 2) + '\n'),
  );
  immutableWrite(
    path.join(folder, 'policy.json'),
    Buffer.from(JSON.stringify(localPolicy, null, 2) + '\n'),
  );
  immutableWrite(
    path.join(
      privateDirectory(root, 'knowledge/registry/notices'),
      plan.metadataNoticeFile,
    ),
    plan.metadataNotice,
  );
  const rawRoot = privateDirectory(
    root,
    '.local/knowledge/local-development/tanzil-1-1/raw',
  );
  const store = new KnowledgeStore(
    path.join(folder, 'knowledge.sqlite'),
    plan.registry,
    'local-development',
  );
  try {
    const imported = importDataset(
      store,
      {
        incomingRoot: path.join(root, 'knowledge/datasets/incoming'),
        rawRoot,
        noticeRoot: path.join(root, 'knowledge/registry/notices'),
      },
      'quran-uthmani.txt',
      'tanzil-quran',
      '1.1',
      decision,
    );
    requireCondition(
      store.db.prepare('PRAGMA integrity_check').get()?.integrity_check ===
        'ok' && store.db.prepare('PRAGMA foreign_key_check').all().length === 0,
      'LOCAL_DATABASE_INTEGRITY_FAILED',
    );
    requireCondition(
      store.db
        .prepare("SELECT count(*) n FROM records WHERE review_state<>'DRAFT'")
        .get()?.n === 0,
      'LOCAL_RECORD_PROMOTED',
    );
    return {
      classification: 'LOCAL_DEVELOPMENT',
      store: '.local/knowledge/local-development/tanzil-1-1/knowledge.sqlite',
      ...imported,
      counts: store.counts(),
      decisionId: decision.id,
      noticeCount: store.db
        .prepare('SELECT count(*) n FROM import_notices')
        .get()?.n,
      verifiedEligible: 0,
      publicEligible: 0,
      aiEligible: 0,
      integrity: 'ok',
      foreignKeyErrors: 0,
    };
  } finally {
    store.close();
  }
}
export function localDevelopmentStatus(root: string) {
  const folder = path.join(
    root,
    '.local/knowledge/local-development/tanzil-1-1',
  );
  if (!existsSync(path.join(folder, 'knowledge.sqlite')))
    return {
      classification: 'LOCAL_DEVELOPMENT',
      status: 'AWAITING_EXPLICIT_FOUNDER_DECISION',
      counts: { surah: 0, ayah: 0, translation: 0 },
      publicEligible: 0,
      aiEligible: 0,
    };
  const plan = localDevelopmentPlan(root, 'tanzil-quran');
  const store = new KnowledgeStore(
    safeFile(folder, 'knowledge.sqlite', ['.sqlite']),
    plan.registry,
    'local-development',
  );
  try {
    const decisions = store.db
      .prepare(
        'SELECT payload,decision_sha256 FROM local_development_decisions',
      )
      .all();
    for (const row of decisions) {
      requireCondition(
        sha256(row.payload as string) === row.decision_sha256,
        'LOCAL_DECISION_RECEIPT_CORRUPT',
      );
      requireLocalDecision(
        plan.registry,
        plan.source,
        plan.artifact,
        parseJson(row.payload as string) as LocalDevelopmentDecision,
      );
    }
    for (const row of store.db
      .prepare('SELECT exact_text,sha256,attribution FROM import_notices')
      .all())
      requireCondition(
        sha256(row.exact_text as string) === row.sha256 &&
          row.attribution === localPolicy.attribution,
        'LOCAL_NOTICE_CORRUPT',
      );
    for (const row of store.db
      .prepare('SELECT raw_file,raw_sha256,report FROM imports')
      .all()) {
      requireCondition(
        sha256(
          readBounded(
            safeFile(path.join(folder, 'raw'), row.raw_file as string, [
              '.txt',
              '.xml',
              '.json',
              '.sqlite',
            ]),
          ),
        ) === row.raw_sha256,
        'LOCAL_RAW_CORRUPT',
      );
      const report = parseJson(
        row.report as string,
      ) as import('./types.ts').ImportReport;
      for (const upstream of report.upstreamArtifacts ?? [])
        requireCondition(
          sha256(
            readBounded(
              safeFile(path.join(folder, 'raw'), upstream.rawFile, [
                '.txt',
                '.xml',
                '.json',
                '.sqlite',
              ]),
            ),
          ) === upstream.sha256,
          'LOCAL_RAW_CORRUPT',
        );
    }
    return {
      classification: 'LOCAL_DEVELOPMENT',
      counts: store.counts(),
      decisionReceipts: decisions.length,
      verifiedEligible: 0,
      publicEligible: 0,
      aiEligible: 0,
      integrity: store.db.prepare('PRAGMA integrity_check').get()
        ?.integrity_check,
      foreignKeyErrors: store.db.prepare('PRAGMA foreign_key_check').all()
        .length,
    };
  } finally {
    store.close();
  }
}

export function verifyLocalTanzil(root: string) {
  const folder = path.join(
    root,
    '.local/knowledge/local-development/tanzil-1-1',
  );
  requireCondition(
    existsSync(path.join(folder, 'founder-decision.json')) &&
      existsSync(path.join(folder, 'knowledge.sqlite')),
    'EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED',
  );
  const plan = localDevelopmentPlan(root, 'tanzil-quran');
  const decision = parseJson(
    decodeUtf8(
      readBounded(safeFile(folder, 'founder-decision.json', ['.json'])),
    ),
  ) as LocalDevelopmentDecision;
  requireLocalDecision(plan.registry, plan.source, plan.artifact, decision);
  const status = localDevelopmentStatus(root);
  requireCondition(
    status.integrity === 'ok' && status.foreignKeyErrors === 0,
    'LOCAL_DATABASE_INTEGRITY_FAILED',
  );
  const paths = {
    incomingRoot: path.join(root, 'knowledge/datasets/incoming'),
    rawRoot: path.join(folder, 'raw'),
    noticeRoot: path.join(root, 'knowledge/registry/notices'),
  };
  const store = new KnowledgeStore(
    safeFile(folder, 'knowledge.sqlite', ['.sqlite']),
    plan.registry,
    'local-development',
  );
  try {
    requireCondition(
      store.db
        .prepare("SELECT count(*) n FROM records WHERE review_state<>'DRAFT'")
        .get()?.n === 0,
      'LOCAL_RECORD_PROMOTED',
    );
    const expected = parseTanzil(
      decodeUtf8(
        readBounded(
          safeFile(paths.incomingRoot, 'quran-uthmani.txt', ['.txt']),
        ),
      ),
      plan.source,
      plan.artifact,
    );
    requireCondition(
      expected.records.length === 6350 && store.counts().records === 6350,
      'LOCAL_QURAN_COUNTS_INVALID',
    );
    for (const record of expected.records)
      requireCondition(
        store.getRecord(record.id, record.version)?.hash ===
          sha256(stableJson(record)),
        'LOCAL_CANONICAL_RECORD_CHANGED',
      );
    const repeated = importDataset(
      store,
      paths,
      'quran-uthmani.txt',
      'tanzil-quran',
      '1.1',
      decision,
    );
    requireCondition(
      repeated.alreadyImported && store.counts().records === 6350,
      'LOCAL_IDEMPOTENCY_FAILED',
    );
    let publicRejected = false,
      aiRejected = false;
    try {
      publicationExport(store);
    } catch {
      publicRejected = true;
    }
    try {
      assertRetrievalGates(
        store,
        store.getRecord(expected.records[0].id, '1.1')!,
      );
    } catch {
      aiRejected = true;
    }
    requireCondition(
      publicRejected && aiRejected,
      'LOCAL_ELIGIBILITY_BOUNDARY_FAILED',
    );
    const rollback = new KnowledgeStore(
      ':memory:',
      plan.registry,
      'local-development',
    );
    try {
      rollback.db.exec(
        "CREATE TRIGGER local_real_rollback BEFORE INSERT ON quran_surahs BEGIN SELECT RAISE(ABORT,'intentional local rollback validation'); END",
      );
      let rejected = false;
      try {
        importDataset(
          rollback,
          paths,
          'quran-uthmani.txt',
          'tanzil-quran',
          '1.1',
          decision,
        );
      } catch (error) {
        rejected =
          error instanceof Error &&
          error.message.includes('intentional local rollback validation');
      }
      requireCondition(rejected, 'LOCAL_ROLLBACK_TEST_DID_NOT_REACH_TRIGGER');
      for (const table of [
        'records',
        'imports',
        'import_notices',
        'local_development_decisions',
        'import_local_decisions',
      ])
        requireCondition(
          rollback.db.prepare(`SELECT count(*) n FROM ${table}`).get()?.n === 0,
          'LOCAL_ROLLBACK_INCOMPLETE',
        );
      requireCondition(
        rollback.db.prepare('PRAGMA foreign_key_check').all().length === 0,
        'LOCAL_ROLLBACK_FOREIGN_KEYS',
      );
    } finally {
      rollback.close();
    }
    return {
      classification: 'LOCAL_DEVELOPMENT',
      canonicalRecordsVerified: 6350,
      counts: store.counts(),
      realIdempotency: 'PASS',
      realRollback: 'PASS',
      publicExportRejected: publicRejected,
      aiRetrievalRejected: aiRejected,
      verifiedEligible: 0,
      publicEligible: 0,
      aiEligible: 0,
      founderDecisionId: decision.id,
    };
  } finally {
    store.close();
  }
}
