import { readdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  readBounded,
  safeFile,
  sha256,
  requireCondition,
  KnowledgeError,
} from './safety.ts';
import { inspectHadithZip } from './hadith-zip.ts';
import { inspectHadeethencPair } from './hadeethenc.ts';

// Original-file metadata inspection only. No assumptions about a provider's content tables.
export function inspectHadithOriginal(file: string) {
  const bytes = readBounded(file),
    hash = sha256(bytes);
  const base = {
    filename: path.basename(file),
    byteLength: bytes.length,
    sha256: hash,
    sourceIdentity: 'NOT VERIFIED',
    datasetVersion: null,
    publisher: null,
    hadithCount: null,
    adapterVerified: false,
    imported: false,
    publicEligible: false,
    aiEligible: false,
  };
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    const result = inspectHadithZip(bytes);
    const entry = {
      filename: result.filename,
      byteLength: result.byteLength,
      sha256: result.sha256,
      compressedSize: result.compressedSize,
      crc32: result.crc32,
    };
    return {
      ...base,
      format: 'ZIP',
      entry,
      extractedToDisk: false,
    };
  }
  requireCondition(
    bytes.subarray(0, 16).equals(Buffer.from('SQLite format 3\0')),
    'HADITH_ORIGINAL_FORMAT_UNSUPPORTED',
  );
  const db = new DatabaseSync(file, {
    readOnly: true,
    allowExtension: false,
    enableForeignKeyConstraints: true,
  });
  try {
    db.exec(
      'PRAGMA trusted_schema=OFF;PRAGMA query_only=ON;PRAGMA cell_size_check=ON;',
    );
    const objects = db
      .prepare('SELECT type,name,sql FROM sqlite_schema ORDER BY type,name')
      .all();
    requireCondition(
      objects.length <= 500 &&
        objects.every((o) => !/CREATE\s+VIRTUAL\s+TABLE/i.test(String(o.sql))),
      'UNSUPPORTED_HADITH_SCHEMA_OBJECTS',
    );
    const tables = objects
      .filter((o) => o.type === 'table')
      .map((o) => ({
        name: o.name,
        columns: db
          .prepare(
            'SELECT cid,name,type,"notnull",pk FROM pragma_table_info(?)',
          )
          .all(o.name as string),
      }));
    const integrity = db.prepare('PRAGMA integrity_check').all();
    requireCondition(
      integrity.length === 1 && integrity[0].integrity_check === 'ok',
      'HADITH_SQLITE_INTEGRITY_FAILED',
    );
    requireCondition(
      sha256(readBounded(file)) === hash,
      'HADITH_ORIGINAL_CHANGED_DURING_INSPECTION',
    );
    let foreignKeyErrors: number | null = null;
    let foreignKeyCheck = 'ok';
    try {
      foreignKeyErrors = db.prepare('PRAGMA foreign_key_check').all().length;
    } catch (error) {
      requireCondition(
        error instanceof Error && /foreign key mismatch/.test(error.message),
        'HADITH_FOREIGN_KEY_CHECK_FAILED',
      );
      foreignKeyCheck = 'SCHEMA_PARENT_KEY_NOT_UNIQUE';
    }
    return {
      ...base,
      format: 'SQLite',
      readOnly: true,
      trustedSchema: false,
      extensionLoading: false,
      tables,
      schemaObjects: objects.map((o) => ({
        type: o.type,
        name: o.name,
        definitionSha256: sha256(String(o.sql)),
      })),
      integrity: 'ok',
      encoding: db.prepare('PRAGMA encoding').get()?.encoding,
      foreignKeyCheck,
      foreignKeyErrors,
    };
  } finally {
    db.close();
  }
}
export function inspectHadithDirectory(incoming: string, relative: string) {
  let names: string[];
  try {
    names = readdirSync(path.join(incoming, relative));
  } catch {
    throw new KnowledgeError('HADITH_ORIGINALS_NOT_SUPPLIED');
  }
  const archives = names.filter((name) => /\.zip$/i.test(name));
  const databases = names.filter((name) =>
    /\.(sqlite|sqlite3|db)$/i.test(name),
  );
  const notices = names.filter((name) =>
    /^(readme|licen[cs]e|copyright|notice|attribution)([._-].*)?\.(txt|md)$/i.test(
      name,
    ),
  );
  const metadata = names.filter((name) =>
    /^(metadata|manifest|provenance)([._-].*)?\.(json|xml)$/i.test(name),
  );
  requireCondition(
    names.length ===
      archives.length + databases.length + notices.length + metadata.length,
    'HADITH_UNEXPECTED_INCOMING_FILE',
  );
  requireCondition(
    archives.length <= 1 &&
      databases.length <= 1 &&
      archives.length + databases.length > 0,
    'HADITH_ORIGINAL_FILE_AMBIGUOUS',
  );
  const resolve = (name: string) =>
    safeFile(incoming, `${relative}/${name}`, [
      '.sqlite',
      '.sqlite3',
      '.db',
      '.zip',
      '.txt',
      '.md',
      '.json',
      '.xml',
    ]);
  const archive = archives[0]
    ? inspectHadithOriginal(resolve(archives[0]))
    : null;
  const databaseFile = databases[0] ? resolve(databases[0]) : null;
  if (archive && 'entry' in archive && databaseFile) {
    requireCondition(
      archive.entry.filename === path.basename(databaseFile),
      'HADITH_ARCHIVE_DATABASE_NAME_MISMATCH',
    );
    const entry = inspectHadithZip(readBounded(resolve(archives[0])));
    requireCondition(
      entry.data.equals(readBounded(databaseFile)),
      'HADITH_ARCHIVE_DATABASE_BYTES_MISMATCH',
    );
  }
  const database = databaseFile ? inspectHadithOriginal(databaseFile) : null;
  requireCondition(
    !database || database.format === 'SQLite',
    'HADITH_EXTRACTED_DATABASE_FORMAT_INVALID',
  );
  return {
    archive,
    database,
    archiveDatabaseBytesMatch: archive && database ? true : null,
    databaseFile,
    notices: notices.map((name) => ({
      filename: name,
      sha256: sha256(readBounded(resolve(name))),
    })),
    metadata: metadata.map((name) => ({
      filename: name,
      sha256: sha256(readBounded(resolve(name))),
    })),
  };
}
export function inspectHadithIncoming(root: string) {
  const incoming = path.join(root, 'knowledge/datasets/incoming');
  const files = (['ar', 'en'] as const).map((language) => {
    const relative = `hadeethenc/${language}`;
    const expected =
      language === 'ar'
        ? '1d5a2b5e89c07903550883af37a29f720e291eb8ca1ab28121bb0e7437fb6c70'
        : 'd428fb67eabbce2fd9ad2dbe8f45d55241ba26441aa06d3d716220ca30bb0a2b';
    const archiveNames = readdirSync(path.join(incoming, relative)).filter(
      (n) => /\.zip$/i.test(n),
    );
    requireCondition(
      archiveNames.length <= 1,
      'HADITH_ORIGINAL_FILE_AMBIGUOUS',
    );
    if (archiveNames[0])
      requireCondition(
        sha256(
          readBounded(
            safeFile(incoming, `${relative}/${archiveNames[0]}`, ['.zip']),
          ),
        ) === expected,
        'HADITH_FOUNDER_ARCHIVE_HASH_MISMATCH',
      );
    const result = inspectHadithDirectory(incoming, relative);
    return {
      declaredLanguage: language,
      officialLinkedAcquisitionUrl: `https://hadeethenc.com/en/browse/download/${language}/sqlite`,
      ...result,
    };
  });
  return {
    purpose:
      'read-only technical verification; no import or eligibility approval',
    files: files.map(file => ({
      declaredLanguage:file.declaredLanguage,
      officialLinkedAcquisitionUrl:file.officialLinkedAcquisitionUrl,
      archive:file.archive,database:file.database,
      archiveDatabaseBytesMatch:file.archiveDatabaseBytesMatch,
      notices:file.notices,metadata:file.metadata,
    })),
    content:
      files[0].databaseFile && files[1].databaseFile
        ? inspectHadeethencPair(files[0].databaseFile, files[1].databaseFile)
            .report
        : null,
    sourceSpecificAdapter: files.every((f) => f.databaseFile)
      ? 'ACTUAL_SQLITE_SCHEMA_VERIFIED'
      : 'EXTRACTED_DATABASE_REQUIRED',
    actualImportedHadithRecords: 0,
  };
}
