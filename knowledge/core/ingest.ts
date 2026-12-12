import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { KnowledgeStore } from './store.ts';
import { requireSourceForIngestion } from './registry.ts';
import { validateHadithDataset, hadithDevelopmentFlags } from './hadith.ts';
import { requireLocalDecision } from './local-policy.ts';
import type { LocalDevelopmentDecision } from './local-policy.ts';
import { validateSchema } from './schema.ts';
import {
  canonicalChecksum,
  naturalKey,
  primaryCitation,
  recordKey,
  validateQuranProfile,
  validateRecordLinks,
} from './records.ts';
import {
  decodeUtf8,
  instructionFlags,
  parseJson,
  readBounded,
  requireCondition,
  safeFile,
  sha256,
  stableJson,
  MAX_BYTES,
} from './safety.ts';
import type {
  Artifact,
  Ayah,
  Dataset,
  ImportReport,
  KnowledgeRecord,
  Source,
  Surah,
} from './types.ts';

export function parseTanzil(
  text: string,
  source: Source,
  artifact: Artifact,
): Dataset {
  const profile = artifact.profile;
  requireCondition(profile, 'QURAN_PROFILE_REQUIRED');
  const records: KnowledgeRecord[] = [];
  for (const metadata of profile.surahs) {
    const surah: Surah = {
      id: `${source.id}:surah:${metadata.number}`,
      kind: 'surah',
      sourceId: source.id,
      datasetVersion: artifact.datasetVersion,
      version: artifact.datasetVersion,
      language: 'ar',
      canonicalSha256: '',
      topics: ['quran'],
      citations: [],
      surahNumber: metadata.number,
      arabicName: metadata.arabicName,
      transliteration: metadata.transliteration,
      englishName: metadata.englishName,
      ayahCount: profile.surahAyahCounts[profile.surahs.indexOf(metadata)],
      numbering: profile.numbering,
    };
    surah.canonicalSha256 = canonicalChecksum(surah);
    surah.citations = [primaryCitation(surah)];
    records.push(surah);
  }
  const lines = (text.startsWith('\uFEFF') ? text.slice(1) : text).split(
    /\r?\n/,
  );
  for (const line of lines) {
    if (line === '' || line.startsWith('#')) continue;
    const fields = line.split('|');
    requireCondition(
      fields.length === 3 &&
        /^[1-9]\d*$/.test(fields[0]) &&
        /^[1-9]\d*$/.test(fields[1]) &&
        fields[2].length > 0,
      'TANZIL_LINE_INVALID',
    );
    const surahNumber = Number(fields[0]),
      ayahNumber = Number(fields[1]);
    const ayah: Ayah = {
      id: `${source.id}:ayah:${profile.script}:${surahNumber}:${ayahNumber}`,
      kind: 'ayah',
      sourceId: source.id,
      datasetVersion: artifact.datasetVersion,
      version: artifact.datasetVersion,
      language: 'ar',
      canonicalSha256: '',
      topics: ['quran'],
      citations: [],
      surahNumber,
      ayahNumber,
      exactArabicText: fields[2],
      script: profile.script,
      numbering: profile.numbering,
    };
    ayah.canonicalSha256 = canonicalChecksum(ayah);
    ayah.citations = [primaryCitation(ayah)];
    records.push(ayah);
  }
  return {
    schemaVersion: 1,
    sourceId: source.id,
    datasetVersion: artifact.datasetVersion,
    synthetic: source.synthetic,
    records,
  };
}

function insertSubtype(
  store: KnowledgeStore,
  record: KnowledgeRecord,
  importId: string,
): void {
  const db = store.db;
  switch (record.kind) {
    case 'surah':
      db.prepare('INSERT INTO quran_surahs VALUES(?,?,?,?,?,?,?,?)').run(
        record.id,
        record.version,
        record.surahNumber,
        record.arabicName,
        record.transliteration,
        record.englishName,
        record.ayahCount,
        record.numbering,
      );
      break;
    case 'ayah':
      db.prepare('INSERT INTO quran_ayahs VALUES(?,?,?,?,?,?,?)').run(
        record.id,
        record.version,
        record.surahNumber,
        record.ayahNumber,
        record.exactArabicText,
        record.script,
        record.numbering,
      );
      break;
    case 'translation':
      db.prepare('INSERT INTO translations VALUES(?,?,?,?,?,?,?,?,?)').run(
        record.id,
        record.version,
        record.ayahId,
        record.ayahVersion,
        record.language,
        record.translatedText,
        record.translator,
        record.edition,
        record.licenseIdentifier,
      );
      if (record.footnotes !== undefined)
        db.prepare('INSERT INTO translation_notes VALUES(?,?,?)').run(
          record.id,
          record.version,
          record.footnotes,
        );
      break;
    case 'hadith':
      db.prepare('INSERT INTO hadith VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(
        record.id,
        record.version,
        record.collection,
        record.book,
        record.chapter,
        record.sourceNumber,
        stableJson(record.alternativeReferences),
        record.arabicText,
        record.englishTranslation,
        record.narrator,
        record.edition,
      );
      record.gradings.forEach((grade, index) =>
        db
          .prepare('INSERT INTO hadith_gradings VALUES(?,?,?,?,?,?,?,?,?,?,?)')
          .run(
            record.id,
            record.version,
            index,
            grade.grade,
            grade.authority,
            grade.sourceId,
            grade.reference,
            grade.notes,
            grade.language ?? null,
            grade.classification ?? null,
            grade.classificationReference ?? null,
          ),
      );
      for (const id of record.sourceContent?.categoryIds ?? [])
        db.prepare('INSERT INTO hadith_category_links VALUES(?,?,?,?,?)').run(
          record.id,
          record.version,
          importId,
          id,
          record.language,
        );
      break;
    case 'tafsir':
      db.prepare(
        'INSERT INTO tafsir VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      ).run(
        record.id,
        record.version,
        record.startAyahId,
        record.startAyahVersion,
        record.endAyahId,
        record.endAyahVersion,
        record.workTitle,
        record.author,
        record.publisher,
        record.edition,
        record.language,
        record.originalExcerpt,
        record.pageReference,
        record.licenseIdentifier,
        stableJson(record.editorialNotes),
      );
      break;
    case 'education':
      db.prepare(
        'INSERT INTO educational_content VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      ).run(
        record.id,
        record.version,
        record.title,
        record.category,
        stableJson(record.audience),
        record.difficulty,
        record.summary,
        record.mainContent,
        stableJson(record.learningObjectives),
        record.author,
        stableJson(record.relatedQuran),
        stableJson(record.relatedHadith),
        stableJson(record.revisionHistory),
        stableJson(record.relatedContent),
      );
      break;
  }
}

export interface IngestPaths {
  incomingRoot: string;
  rawRoot: string;
  noticeRoot: string;
}
export function importDataset(
  store: KnowledgeStore,
  paths: IngestPaths,
  inputFile: string,
  sourceId: string,
  datasetVersion: string,
  localDecision?: LocalDevelopmentDecision,
): { report: ImportReport; alreadyImported: boolean } {
  const source = store.getSource(sourceId);
  requireCondition(source, 'UNKNOWN_SOURCE');
  const artifact = source.artifacts.find(
    (item) => item.datasetVersion === datasetVersion,
  );
  requireCondition(artifact, 'UNREGISTERED_ARTIFACT');
  if (store.mode === 'local-development')
    requireLocalDecision(store.registry, source, artifact, localDecision);
  else {
    requireCondition(
      !localDecision,
      'LOCAL_DECISION_CANNOT_AUTHORIZE_PRODUCTION',
    );
    requireSourceForIngestion(store.registry, source, artifact);
  }
  requireCondition(
    !source.synthetic ||
      store.mode === 'fixture' ||
      store.mode === 'local-development',
    'FIXTURE_IN_PRODUCTION',
  );
  const filename = safeFile(
    paths.incomingRoot,
    inputFile,
    artifact.format === 'tanzil-pipe-v1' ? ['.txt'] : ['.json'],
  );
  const bytes = readBounded(filename),
    hash = sha256(bytes);
  requireCondition(
    hash === artifact.sha256 && bytes.length === artifact.byteLength,
    'ARTIFACT_CHECKSUM_OR_SIZE_MISMATCH',
  );
  const notices = artifact.notices.map((notice) => {
    const file = safeFile(paths.noticeRoot, notice.file, ['.txt', '.md']);
    const original = readBounded(file);
    requireCondition(
      sha256(original) === notice.sha256,
      'LICENSE_NOTICE_CHECKSUM_MISMATCH',
    );
    return { ...notice, text: decodeUtf8(original) };
  });
  const upstream = (artifact.upstreamFiles ?? []).map((item) => {
    const file = safeFile(paths.incomingRoot, item.file, [
      '.txt',
      '.json',
      '.xml',
      '.sqlite',
    ]);
    const original = readBounded(file);
    requireCondition(
      original.length === item.byteLength && sha256(original) === item.sha256,
      'UPSTREAM_ARTIFACT_CHECKSUM_OR_SIZE_MISMATCH',
    );
    return {
      ...item,
      original,
      rawFile: `${source.id}/${datasetVersion}/${item.sha256}${path.extname(file)}`,
    };
  });
  // Original bytes are content-addressed and never replaced, even for rejected parses.
  const relativeRaw = `${source.id}/${datasetVersion}/${hash}${path.extname(filename)}`;
  safeCreateDirectory(paths.rawRoot, `${source.id}/${datasetVersion}`);
  const archive = safeArchivePath(paths.rawRoot, relativeRaw);
  if (existsSync(archive))
    requireCondition(
      sha256(readFileSync(archive)) === hash,
      'RAW_ARCHIVE_CORRUPT',
    );
  else writeFileSync(archive, bytes, { flag: 'wx' });
  for (const item of upstream) {
    const target = safeArchivePath(paths.rawRoot, item.rawFile);
    if (existsSync(target))
      requireCondition(
        sha256(readBounded(target)) === item.sha256,
        'RAW_ARCHIVE_CORRUPT',
      );
    else writeFileSync(target, item.original, { flag: 'wx' });
  }
  const dataset =
    artifact.format === 'tanzil-pipe-v1'
      ? parseTanzil(decodeUtf8(bytes), source, artifact)
      : parseJson(decodeUtf8(bytes));
  validateSchema(dataset, 'dataset');
  const data = dataset as Dataset;
  validateHadithDataset(data);
  requireCondition(
    data.sourceId === source.id &&
      data.datasetVersion === datasetVersion &&
      data.synthetic === source.synthetic,
    'DATASET_IDENTITY_MISMATCH',
  );
  requireCondition(
    data.records.length === artifact.expectedRecords,
    'DATASET_RECORD_COUNT_MISMATCH',
  );
  requireCondition(
    source.synthetic || !stableJson(data).includes('SYNTHETIC TEST'),
    'SYNTHETIC_TEXT_IN_REAL_DATASET',
  );
  const ids = new Set<string>(),
    natural = new Set<string>();
  const allowedKinds: Record<Source['category'], KnowledgeRecord['kind'][]> = {
    quran: ['surah', 'ayah'],
    translation: ['translation'],
    hadith: ['hadith'],
    tafsir: ['tafsir'],
    education: ['education'],
    fixture: ['surah', 'ayah', 'translation', 'hadith', 'tafsir', 'education'],
  };
  for (const record of data.records) {
    requireCondition(
      record.sourceId === source.id && record.datasetVersion === datasetVersion,
      'RECORD_SOURCE_VERSION_MISMATCH',
    );
    requireCondition(
      allowedKinds[source.category].includes(record.kind),
      'SOURCE_CATEGORY_MISMATCH',
    );
    requireCondition(
      !source.synthetic ||
        (record.id.startsWith('fixture-') &&
          stableJson(record).includes('SYNTHETIC TEST')),
      'UNLABELED_FIXTURE',
    );
    requireCondition(!ids.has(record.id), 'DUPLICATE_RECORD_ID');
    ids.add(record.id);
    const key = naturalKey(record);
    requireCondition(!natural.has(key), 'DUPLICATE_NATURAL_KEY');
    natural.add(key);
  }
  const staged = new Map(
    data.records.map((record) => [recordKey(record), record]),
  );
  const previousRecords = store.records();
  const getRecord = (id: string, version: string) =>
    staged.get(`${id}@${version}`) ?? store.getRecord(id, version)?.record;
  const knownIds = new Set([
    ...ids,
    ...previousRecords.map((item) => item.record.id),
  ]);
  const topics = new Set(store.registry.topics.map((topic) => topic.id));
  for (const record of data.records)
    validateRecordLinks(
      record,
      getRecord,
      (id) => store.getSource(id),
      knownIds,
      topics,
    );
  validateQuranProfile(data.records, artifact.profile);
  const importId = sha256(`${source.id}\n${datasetVersion}\n${hash}`);
  const counts: ImportReport['counts'] = {
    surah: 0,
    ayah: 0,
    translation: 0,
    hadith: 0,
    tafsir: 0,
    education: 0,
  };
  data.records.forEach((record) => counts[record.kind]++);
  const report: ImportReport = {
    importId,
    sourceId: source.id,
    datasetVersion,
    rawSha256: hash,
    format: artifact.format,
    synthetic: source.synthetic,
    counts,
    recordCount: data.records.length,
    coverage: artifact.profile?.coverage ?? 'not-applicable',
    checks: [
      store.mode === 'local-development'
        ? 'scoped-local-permission-and-explicit-founder-decision'
        : 'registered-source-permissions',
      'authorized-artifact-and-notices',
      'raw-byte-checksum',
      'strict-schema',
      'canonical-text-checksums',
      'duplicate-identities',
      'source-specific-counts-and-conventions',
      'citation-and-reference-integrity',
      'transactional-write',
    ],
    ...(store.mode === 'local-development'
      ? {
          classification: 'LOCAL_DEVELOPMENT' as const,
          localDecisionId: localDecision!.id,
        }
      : {}),
    ...(upstream.length
      ? {
          upstreamArtifacts: upstream.map(
            ({ file, rawFile, sha256, byteLength }) => ({
              file,
              rawFile,
              sha256,
              byteLength,
            }),
          ),
        }
      : {}),
  };
  return store.transaction(() => {
    if (store.mode === 'local-development') {
      const decision = localDecision!;
      const decisionJson = stableJson(decision),
        digest = sha256(decisionJson);
      const existing = store.db
        .prepare(
          'SELECT decision_sha256 FROM local_development_decisions WHERE id=?',
        )
        .get(decision.id);
      requireCondition(
        !existing || existing.decision_sha256 === digest,
        'LOCAL_DECISION_RECEIPT_CONFLICT',
      );
      store.db
        .prepare(
          'INSERT OR IGNORE INTO local_development_decisions VALUES(?,?,?,?,?)',
        )
        .run(decision.id, source.id, artifact.sha256, digest, decisionJson);
    }
    const old = store.db
      .prepare(
        'SELECT raw_sha256,report FROM imports WHERE source_id=? AND dataset_version=?',
      )
      .get(source.id, datasetVersion);
    if (old) {
      requireCondition(old.raw_sha256 === hash, 'DATASET_VERSION_CONFLICT');
      const persisted = parseJson(old.report as string) as ImportReport;
      requireCondition(
        stableJson(persisted) === stableJson(report),
        'IMPORT_REPORT_MISMATCH',
      );
      for (const record of data.records)
        requireCondition(
          store.getRecord(record.id, record.version)?.hash ===
            sha256(stableJson(record)),
          'IDEMPOTENT_RECORD_MISMATCH',
        );
      return { report: persisted, alreadyImported: true };
    }
    store.db
      .prepare(
        'INSERT INTO imports(id,source_id,dataset_version,raw_sha256,raw_file,report) VALUES(?,?,?,?,?,?)',
      )
      .run(
        importId,
        source.id,
        datasetVersion,
        hash,
        relativeRaw,
        stableJson(report),
      );
    if (localDecision)
      store.db
        .prepare('INSERT INTO import_local_decisions VALUES(?,?)')
        .run(importId, localDecision.id);
    for (const notice of notices)
      store.db
        .prepare('INSERT INTO import_notices VALUES(?,?,?,?,?)')
        .run(
          importId,
          notice.file,
          notice.sha256,
          notice.text,
          source.attribution!,
        );
    // Sorting makes the processed representation independent of input record ordering.
    for (const category of data.hadithCategories ?? [])
      store.db
        .prepare('INSERT INTO hadith_source_categories VALUES(?,?,?,?,?,?)')
        .run(
          importId,
          category.id,
          category.language,
          category.parentId,
          category.exactTitle,
          category.sourceUrl,
        );
    const ordered = [...data.records].sort((a, b) =>
      recordKey(a) < recordKey(b) ? -1 : 1,
    );
    for (const record of ordered) {
      requireCondition(
        !store.getRecord(record.id, record.version),
        'RECORD_VERSION_CONFLICT',
      );
      store.db
        .prepare(
          'INSERT INTO records(id,version,source_id,dataset_version,kind,language,payload,payload_sha256,canonical_sha256,natural_key,import_id,risk_flags) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
        )
        .run(
          record.id,
          record.version,
          source.id,
          datasetVersion,
          record.kind,
          record.language,
          stableJson(record),
          sha256(stableJson(record)),
          record.canonicalSha256,
          naturalKey(record),
          importId,
          stableJson([
            ...instructionFlags(record),
            ...(record.kind === 'hadith' ? hadithDevelopmentFlags(record) : []),
          ]),
        );
      insertSubtype(store, record, importId);
      for (const topic of record.topics)
        store.db
          .prepare('INSERT INTO record_topics VALUES(?,?,?)')
          .run(record.id, record.version, topic);
      for (const citation of record.citations)
        store.db
          .prepare('INSERT INTO citations VALUES(?,?,?,?,?,?,?)')
          .run(
            record.id,
            record.version,
            citation.id,
            citation.sourceId,
            citation.recordId,
            citation.recordVersion,
            stableJson(citation),
          );
    }
    requireCondition(
      store.db.prepare('PRAGMA foreign_key_check').all().length === 0,
      'FOREIGN_KEY_FAILURE',
    );
    return { report, alreadyImported: false };
  });
}

function safeArchivePath(root: string, relative: string): string {
  // Inspect the existing parent chain as well as filenames; no junction/symlink roots.
  const result = path.resolve(root, relative);
  const probe = safeFileDirectory(
    root,
    relative.split('/').slice(0, -1).join('/'),
  );
  requireCondition(path.dirname(result) === probe, 'RAW_PATH_ESCAPE');
  if (existsSync(result))
    return safeFile(root, relative, ['.json', '.txt', '.xml', '.sqlite']);
  return result;
}
import { lstatSync, realpathSync } from 'node:fs';
function safeCreateDirectory(root: string, relative: string): void {
  requireCondition(!lstatSync(root).isSymbolicLink(), 'SYMLINK_REJECTED');
  let current = realpathSync(root);
  for (const part of relative.split('/')) {
    requireCondition(
      part &&
        part !== '.' &&
        part !== '..' &&
        !part.includes('\\') &&
        !part.includes(':'),
      'RAW_PATH_ESCAPE',
    );
    current = path.join(current, part);
    if (!existsSync(current)) mkdirSync(current);
    requireCondition(
      !lstatSync(current).isSymbolicLink() && lstatSync(current).isDirectory(),
      'SYMLINK_REJECTED',
    );
  }
}
function safeFileDirectory(root: string, relative: string): string {
  const base = realpathSync(root);
  let current = base;
  for (const part of relative.split('/')) {
    requireCondition(
      part &&
        part !== '.' &&
        part !== '..' &&
        !part.includes('\\') &&
        !part.includes(':'),
      'RAW_PATH_ESCAPE',
    );
    current = path.join(current, part);
    requireCondition(!lstatSync(current).isSymbolicLink(), 'SYMLINK_REJECTED');
  }
  requireCondition(
    realpathSync(current).startsWith(base + path.sep),
    'RAW_PATH_ESCAPE',
  );
  return current;
}

export function materializeImport(
  store: KnowledgeStore,
  importId: string,
): { report: ImportReport; processed: KnowledgeRecord[] } {
  const row = store.db
    .prepare('SELECT report FROM imports WHERE id=?')
    .get(importId);
  requireCondition(row, 'UNKNOWN_IMPORT');
  const processed = store
    .records()
    .filter((item) => item.importId === importId)
    .map((item) => item.record);
  const report = parseJson(row.report as string) as ImportReport;
  requireCondition(
    processed.length === report.recordCount,
    'PROCESSED_COUNT_MISMATCH',
  );
  return { report, processed };
}
export function validateArtifactSize(bytes: number): void {
  requireCondition(bytes <= MAX_BYTES, 'OVERSIZED_FILE');
}
