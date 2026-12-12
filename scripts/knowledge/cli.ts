import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  lstatSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRegistry, registryDigest } from '../../knowledge/core/registry.ts';
import { KnowledgeStore } from '../../knowledge/core/store.ts';
import { inspectTanzil } from '../../knowledge/core/acquisition.ts';
import { inspectHadithIncoming } from '../../knowledge/core/hadith-inspection.ts';
import {
  localDevelopmentPlan,
  importLocalTanzil,
  localDevelopmentStatus,
  verifyLocalTanzil,
} from '../../knowledge/core/local-development.ts';
import { founderConfirmation } from '../../knowledge/core/local-policy.ts';
import {
  inspectQuranIntegration,
  prepareQuranIntegration,
} from '../../knowledge/core/quran-integration.ts';
import {
  importDataset,
  materializeImport,
} from '../../knowledge/core/ingest.ts';
import {
  publicationExport,
  reviewSource,
  transitionRecord,
  transitionSource,
} from '../../knowledge/core/review.ts';
import {
  KnowledgeError,
  requireCondition,
  sha256,
  stableJson,
  safeFile,
  readBounded,
  decodeUtf8,
  parseJson,
} from '../../knowledge/core/safety.ts';
import type {
  Gate,
  ReviewState,
  SourceState,
  QuranProfile,
} from '../../knowledge/core/types.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const knowledge = path.join(root, 'knowledge');
const [command, ...args] = process.argv.slice(2);
function exactArgs(count: number): void {
  requireCondition(args.length === count, 'ARGUMENT_COUNT_MISMATCH');
}
function writeJson(folder: string, name: string, value: unknown): void {
  requireCondition(
    /^[a-z0-9][a-z0-9.-]*\.json$/.test(name),
    'UNSAFE_OUTPUT_FILENAME',
  );
  mkdirSync(folder, { recursive: true });
  requireCondition(!lstatSync(folder).isSymbolicLink(), 'SYMLINK_REJECTED');
  const file = path.join(folder, name);
  if (existsSync(file))
    requireCondition(!lstatSync(file).isSymbolicLink(), 'SYMLINK_REJECTED');
  const data = JSON.stringify(value, null, 2) + '\n';
  // Generated metadata may be refreshed; religious source blobs are written only by ingestion.
  writeFileSync(file, data, { flag: 'w' });
}
let store: KnowledgeStore | undefined;
try {
  const generation = process.env.FALAH_KNOWLEDGE_REGISTRY_GENERATION;
  if (generation)
    requireCondition(
      /^[a-z0-9][a-z0-9-]{0,63}$/.test(generation),
      'UNSAFE_REGISTRY_GENERATION',
    );
  const registryFolder = generation
    ? path.join(root, '.local', 'knowledge', 'registry-generations', generation)
    : undefined;
  if (registryFolder)
    for (const filename of ['sources', 'evidence', 'reviewers', 'topics'])
      safeFile(registryFolder, `${filename}.json`, ['.json']);
  const registry = loadRegistry(registryFolder);
  if (command === 'hadith-inspect') {
    exactArgs(0);
    const report = inspectHadithIncoming(root);
    writeJson(
      path.join(knowledge, 'reports'),
      'phase-02.4.1-hadith-inspection.json',
      report,
    );
    console.log(JSON.stringify(report, null, 2));
  } else if (command === 'local-plan') {
    exactArgs(1);
    const plan = localDevelopmentPlan(root, args[0]);
    console.log(
      JSON.stringify(
        {
          sourceId: plan.sourceId,
          eligibleForScopedLocalDecision: plan.eligible,
          datasetVersion: plan.artifact.datasetVersion,
          artifactSha256: plan.artifact.sha256,
          policy: plan.eligible ? plan.policy : undefined,
          decisionRequired: plan.eligible ? plan.decision : undefined,
          blocker: !plan.eligible ? plan.reason : undefined,
          noApprovalRecorded: true,
        },
        null,
        2,
      ),
    );
  } else if (command === 'local-import') {
    exactArgs(2);
    requireCondition(
      args[0] === 'tanzil-quran',
      'SOURCE_NOT_ELIGIBLE_FOR_LOCAL_DEVELOPMENT',
    );
    requireCondition(
      args[1] === '--confirm-tanzil-private-development',
      'EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED',
    );
    const report = importLocalTanzil(
      root,
      founderConfirmation,
      'Explicit founder confirmation of this scoped private-development command; acquisition/custody/technical responsibility only, no professional approval.',
    );
    writeJson(
      path.join(knowledge, 'reports'),
      'phase-02.3-local-import.json',
      report,
    );
    console.log(JSON.stringify(report, null, 2));
  } else if (command === 'local-verify') {
    exactArgs(0);
    const report = verifyLocalTanzil(root);
    writeJson(
      path.join(knowledge, 'reports'),
      'phase-02.3-local-verification.json',
      report,
    );
    console.log(JSON.stringify(report, null, 2));
  } else if (command === 'local-status') {
    exactArgs(0);
    const report = localDevelopmentStatus(root);
    writeJson(
      path.join(knowledge, 'reports'),
      'phase-02.3-local-status.json',
      report,
    );
    console.log(JSON.stringify(report, null, 2));
  } else if (command === 'quran-check' || command === 'quran-prepare') {
    exactArgs(0);
    requireCondition(!generation, 'PREPARE_REQUIRES_BASE_REGISTRY');
    const report =
      command === 'quran-prepare'
        ? prepareQuranIntegration(root, registry)
        : inspectQuranIntegration(root, registry).manifest;
    writeJson(
      path.join(knowledge, 'reports'),
      'phase-02.2-quran-validation.json',
      report,
    );
    console.log(JSON.stringify(report, null, 2));
  } else if (command === 'tanzil-check') {
    exactArgs(2);
    const incoming = path.join(knowledge, 'datasets', 'incoming');
    const source = registry.sources.find((s) => s.id === 'tanzil-quran');
    requireCondition(source, 'SOURCE_NOT_FOUND');
    const bytes = readBounded(safeFile(incoming, args[0], ['.txt']));
    const profile = parseJson(
      decodeUtf8(readBounded(safeFile(incoming, args[1], ['.json']))),
    ) as QuranProfile;
    const report = inspectTanzil(bytes, source, profile);
    writeJson(
      path.join(knowledge, 'reports'),
      `tanzil-preflight-${report.sha256}.json`,
      report,
    );
    console.log(JSON.stringify(report, null, 2));
  } else if (command === 'validate-registry') {
    exactArgs(0);
    const report = {
      result: 'PASS',
      registrySha256: registryDigest(registry),
      sources: registry.sources.length,
      topics: registry.topics.length,
      assignedReviewers: registry.reviewers.length,
      ingestionApproved: registry.sources.filter(
        (s) =>
          s.state === 'APPROVED_FOR_INGESTION' ||
          s.state === 'APPROVED_FOR_PUBLICATION',
      ).length,
      publicationApproved: registry.sources.filter(
        (s) => s.state === 'APPROVED_FOR_PUBLICATION',
      ).length,
    };
    writeJson(
      path.join(knowledge, 'reports'),
      'registry-validation.json',
      report,
    );
    console.log(JSON.stringify(report, null, 2));
  } else {
    const storeName = process.env.FALAH_KNOWLEDGE_STORE ?? 'falah';
    requireCondition(
      /^[a-z0-9][a-z0-9-]{0,63}$/.test(storeName),
      'UNSAFE_STORE_NAME',
    );
    store = new KnowledgeStore(
      path.join(root, '.local', 'knowledge', `${storeName}.sqlite`),
      registry,
    );
    const paths = {
      incomingRoot: path.join(knowledge, 'datasets', 'incoming'),
      rawRoot: path.join(knowledge, 'datasets', 'raw'),
      noticeRoot: path.join(knowledge, 'registry', 'notices'),
    };
    if (command === 'init' || command === 'status') {
      exactArgs(0);
      const counts = store.counts();
      console.log(
        JSON.stringify(
          {
            result: 'PASS',
            store: `.local/knowledge/${storeName}.sqlite`,
            mode: store.mode,
            counts,
            publicationEligible: publicationExport(store).recordCount,
            retrievalEligible: publicationExport(store, 'retrieval')
              .recordCount,
            integrity: store.db.prepare('PRAGMA integrity_check').all(),
            foreignKeyErrors: store.db
              .prepare('PRAGMA foreign_key_check')
              .all(),
          },
          null,
          2,
        ),
      );
    } else if (command === 'import') {
      exactArgs(3);
      const [input, sourceId, version] = args;
      const result = importDataset(store, paths, input, sourceId, version);
      // DB commit is authoritative. A later filesystem/report error is explicitly reported.
      try {
        const materialized = materializeImport(store, result.report.importId);
        writeJson(
          path.join(knowledge, 'reports'),
          `${result.report.importId}.json`,
          result.report,
        );
        writeJson(
          path.join(knowledge, 'datasets', 'processed'),
          `${result.report.importId}.json`,
          {
            purpose: 'internal-review-only',
            publicationEligible: false,
            records: materialized.processed,
          },
        );
        writeJson(
          path.join(knowledge, 'manifests'),
          `${result.report.importId}.json`,
          {
            ...result.report,
            processedSha256: sha256(stableJson(materialized.processed)),
          },
        );
      } catch {
        throw new KnowledgeError(
          'IMPORT_COMMITTED_EXPORT_PENDING',
          result.report.importId,
        );
      }
      console.log(JSON.stringify({ result: 'PASS', ...result }, null, 2));
    } else if (command === 'export') {
      exactArgs(1);
      requireCondition(
        args[0] === 'publication' || args[0] === 'retrieval',
        'UNKNOWN_EXPORT_PURPOSE',
      );
      const output = publicationExport(store, args[0], paths.noticeRoot);
      writeJson(path.join(knowledge, 'exports'), `${args[0]}.json`, output);
      console.log(
        JSON.stringify({
          result: 'PASS',
          purpose: args[0],
          recordCount: output.recordCount,
        }),
      );
    } else if (command === 'source-review') {
      exactArgs(5);
      reviewSource(
        store,
        args[0],
        args[1] as Gate,
        args[2],
        args[3].split(','),
        args[4],
      );
      console.log(
        'PASS: source decision appended; source state was not advanced.',
      );
    } else if (command === 'source-state') {
      exactArgs(4);
      transitionSource(
        store,
        args[0],
        args[1] as SourceState,
        args[2],
        args[3],
      );
      console.log('PASS: explicit source transition recorded.');
    } else if (command === 'record-state') {
      exactArgs(6);
      transitionRecord(
        store,
        args[0],
        args[1],
        args[2] as ReviewState,
        args[3],
        args[4].split(','),
        args[5],
      );
      console.log('PASS: explicit record review transition recorded.');
    } else if (command === 'verify-store') {
      exactArgs(0);
      const records = store.records();
      for (const row of store.db
        .prepare('SELECT raw_file,raw_sha256,report FROM imports')
        .all()) {
        const { safeFile, readBounded } =
          await import('../../knowledge/core/safety.ts');
        requireCondition(
          sha256(
            readBounded(
              safeFile(paths.rawRoot, row.raw_file as string, [
                '.json',
                '.txt',
                '.sqlite',
                '.xml',
              ]),
            ),
          ) === row.raw_sha256,
          'RAW_ARCHIVE_CORRUPT',
        );
        const importedReport = parseJson(
          row.report as string,
        ) as import('../../knowledge/core/types.ts').ImportReport;
        for (const item of importedReport.upstreamArtifacts ?? [])
          requireCondition(
            sha256(
              readBounded(
                safeFile(paths.rawRoot, item.rawFile, [
                  '.txt',
                  '.json',
                  '.xml',
                  '.sqlite',
                ]),
              ),
            ) === item.sha256,
            'UPSTREAM_RAW_ARCHIVE_CORRUPT',
          );
      }
      requireCondition(
        store.db.prepare('PRAGMA integrity_check').get()?.integrity_check ===
          'ok',
        'SQLITE_INTEGRITY_FAILED',
      );
      requireCondition(
        store.db.prepare('PRAGMA foreign_key_check').all().length === 0,
        'SQLITE_FOREIGN_KEYS_FAILED',
      );
      const report = {
        result: 'PASS',
        counts: store.counts(),
        verifiedRecordHashes: records.length,
        realQuranIntegrity: records.some((r) => r.record.kind === 'ayah')
          ? 'CHECKED_RECORD_HASHES_ONLY'
          : 'NOT TESTED — no Quran records imported into this store',
        registrySha256: registryDigest(registry),
      };
      writeJson(
        path.join(knowledge, 'reports'),
        'store-validation.json',
        report,
      );
      console.log(JSON.stringify(report, null, 2));
    } else {
      // Read the local usage document; this command never fetches source websites.
      requireCondition(command !== undefined, 'COMMAND_REQUIRED');
      readFileSync(path.join(root, 'docs', 'DATA_INGESTION.md'), 'utf8');
      throw new KnowledgeError('UNKNOWN_COMMAND');
    }
  }
} catch (error) {
  const code =
    error instanceof KnowledgeError ? error.code : 'LOCAL_OPERATION_FAILED';
  const failure = {
    result: 'FAIL',
    code,
    note: 'No approval is implied. For an import, raw authorized bytes may remain quarantined. IMPORT_COMMITTED_EXPORT_PENDING means the SQLite commit succeeded and metadata materialization must be retried.',
  };
  writeJson(path.join(knowledge, 'reports'), 'last-failure.json', failure);
  console.error(JSON.stringify(failure, null, 2));
  process.exitCode = 1;
} finally {
  store?.close();
}
