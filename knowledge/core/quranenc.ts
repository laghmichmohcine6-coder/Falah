import { DatabaseSync } from 'node:sqlite';
import {
  readBounded,
  requireCondition,
  sha256,
  stableJson,
  decodeUtf8,
  safeTextTree,
  parseJson,
} from './safety.ts';
import { canonicalChecksum, primaryCitation } from './records.ts';
import { validateSchema } from './schema.ts';
import type { Ayah, Dataset, Source, Translation } from './types.ts';

export interface RowwadMetadata {
  key: 'english_rwwad';
  version: '1.0.21';
  title: string;
  description: string;
  language_iso_code: 'en';
  direction: 'ltr';
  last_update: number;
  database_uncompressed_url: string;
}
export function rowwadMetadata(bytes: Uint8Array): RowwadMetadata {
  const value = parseJson(decodeUtf8(bytes)) as { translations?: unknown[] };
  requireCondition(
    value && Array.isArray(value.translations),
    'QURANENC_METADATA_INVALID',
  );
  const found = value.translations.filter(
    (item): item is RowwadMetadata =>
      !!item &&
      typeof item === 'object' &&
      (item as RowwadMetadata).key === 'english_rwwad',
  );
  requireCondition(found.length === 1, 'ROWWAD_METADATA_AMBIGUOUS');
  const item = found[0];
  requireCondition(
    item.version === '1.0.21' &&
      item.language_iso_code === 'en' &&
      item.direction === 'ltr' &&
      item.title === 'English Translation - Rowwad Translation Center' &&
      typeof item.description === 'string' &&
      item.description.startsWith(
        'Translated by the team of the Rowwad Translation Center,',
      ) &&
      Number.isSafeInteger(item.last_update) &&
      item.database_uncompressed_url ===
        'https://quranenc.com/downloads/sqlite/english_rwwad.sqlite',
    'ROWWAD_METADATA_IDENTITY_MISMATCH',
  );
  return item;
}
export function readRowwad(
  file: string,
  metadataBytes: Uint8Array,
  ayahs: Ayah[],
  source: Source,
) {
  const bytes = readBounded(file);
  requireCondition(
    bytes.subarray(0, 16).equals(Buffer.from('SQLite format 3\0')),
    'NOT_SQLITE',
  );
  const metadata = rowwadMetadata(metadataBytes),
    rawSha256 = sha256(bytes),
    metadataSha256 = sha256(metadataBytes);
  requireCondition(
    source.category === 'translation' &&
      source.datasetVersion === metadata.version &&
      source.edition &&
      source.licenseIdentifier &&
      !source.synthetic,
    'ROWWAD_SOURCE_METADATA_REQUIRED',
  );
  const db = new DatabaseSync(file, {
    readOnly: true,
    allowExtension: false,
    enableForeignKeyConstraints: true,
  });
  try {
    db.exec(
      'PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; PRAGMA cell_size_check=ON;',
    );
    const schema = db
      .prepare(
        'SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name',
      )
      .all();
    requireCondition(
      schema.length === 1 &&
        schema[0].type === 'table' &&
        schema[0].name === 'translations' &&
        !/VIRTUAL|GENERATED/i.test(String(schema[0].sql)),
      'ROWWAD_SCHEMA_CHANGED',
    );
    const columns = db.prepare('PRAGMA table_info(translations)').all();
    const expected = [
      ['id', 'INTEGER', 1, 1],
      ['sura', 'INTEGER', 0, 0],
      ['aya', 'INTEGER', 0, 0],
      ['translation', 'TEXT', 0, 0],
      ['footnotes', 'TEXT', 0, 0],
    ];
    requireCondition(
      stableJson(columns.map((c) => [c.name, c.type, c.notnull, c.pk])) ===
        stableJson(expected) &&
        db.prepare('PRAGMA index_list(translations)').all().length === 0,
      'ROWWAD_COLUMNS_CHANGED',
    );
    requireCondition(
      db.prepare('PRAGMA encoding').get()?.encoding === 'UTF-8',
      'ROWWAD_ENCODING_UNSUPPORTED',
    );
    requireCondition(
      db.prepare('PRAGMA integrity_check').get()?.integrity_check === 'ok',
      'ROWWAD_SQLITE_INTEGRITY_FAILED',
    );
    requireCondition(
      db.prepare('PRAGMA foreign_key_check').all().length === 0,
      'ROWWAD_FOREIGN_KEY_FAILURE',
    );
    requireCondition(
      db.prepare('SELECT count(*) AS count FROM translations').get()?.count ===
        6236 && ayahs.length === 6236,
      'ROWWAD_RECORD_COUNT',
    );
    const targets = new Map(
      ayahs.map((a) => [`${a.surahNumber}:${a.ayahNumber}`, a]),
    );
    requireCondition(targets.size === 6236, 'ARABIC_DUPLICATE_REFERENCE');
    const rows = db
      .prepare(
        'SELECT id,sura,aya,translation,footnotes,CAST(translation AS BLOB) text_bytes,CAST(footnotes AS BLOB) note_bytes FROM translations ORDER BY sura,aya,id',
      )
      .all();
    const references = new Set<string>(),
      ids = new Set<number>();
    let nonemptyFootnotes = 0,
      markers = 0;
    const records: Translation[] = rows.map((row, index) => {
      requireCondition(
        typeof row.id === 'number' &&
          Number.isSafeInteger(row.id) &&
          row.id === index + 1 &&
          !ids.has(row.id),
        'ROWWAD_ID_SEQUENCE',
      );
      ids.add(row.id);
      requireCondition(
        typeof row.sura === 'number' &&
          Number.isSafeInteger(row.sura) &&
          typeof row.aya === 'number' &&
          Number.isSafeInteger(row.aya),
        'ROWWAD_REFERENCE_TYPE',
      );
      const key = `${row.sura}:${row.aya}`,
        ayah = targets.get(key);
      requireCondition(
        ayah && !references.has(key),
        'ROWWAD_REFERENCE_ALIGNMENT',
      );
      references.add(key);
      requireCondition(
        typeof row.translation === 'string' &&
          row.translation.trim().length > 0 &&
          typeof row.footnotes === 'string' &&
          row.text_bytes instanceof Uint8Array &&
          row.note_bytes instanceof Uint8Array,
        'ROWWAD_TEXT_TYPE',
      );
      requireCondition(
        decodeUtf8(row.text_bytes) === row.translation &&
          decodeUtf8(row.note_bytes) === row.footnotes &&
          !row.translation.includes('\uFFFD') &&
          !row.footnotes.includes('\uFFFD'),
        'ROWWAD_TEXT_ENCODING',
      );
      const textMarkers = [...row.translation.matchAll(/\[(\d+)\]/g)].map(
        (m) => m[1],
      );
      const noteMarkers = [...row.footnotes.matchAll(/\[(\d+)\]/g)].map(
        (m) => m[1],
      );
      requireCondition(
        stableJson(textMarkers) === stableJson(noteMarkers) &&
          new Set(noteMarkers).size === noteMarkers.length,
        'ROWWAD_FOOTNOTE_MARKERS',
      );
      nonemptyFootnotes += Number(row.footnotes.length > 0);
      markers += textMarkers.length;
      const record: Translation = {
        id: `${source.id}:translation:english_rwwad:${row.sura}:${row.aya}`,
        kind: 'translation',
        sourceId: source.id,
        datasetVersion: metadata.version,
        version: metadata.version,
        language: 'en',
        canonicalSha256: '',
        topics: ['quran'],
        citations: [],
        ayahId: ayah.id,
        ayahVersion: ayah.version,
        translatedText: row.translation,
        footnotes: row.footnotes,
        translator: 'Team of the Rowwad Translation Center',
        edition: source.edition!,
        licenseIdentifier: source.licenseIdentifier!,
        sourceReference: {
          key: metadata.key,
          recordId: String(row.id),
          surahNumber: row.sura,
          ayahNumber: row.aya,
          rawDatasetSha256: rawSha256,
          metadataSha256,
        },
      };
      record.canonicalSha256 = canonicalChecksum(record);
      record.citations = [primaryCitation(record), primaryCitation(ayah)];
      return record;
    });
    requireCondition(
      references.size === targets.size,
      'ROWWAD_MISSING_TRANSLATIONS',
    );
    const dataset: Dataset = {
      schemaVersion: 1,
      sourceId: source.id,
      datasetVersion: metadata.version,
      synthetic: false,
      records,
    };
    validateSchema(dataset, 'dataset');
    safeTextTree(dataset);
    requireCondition(
      sha256(readBounded(file)) === rawSha256,
      'ROWWAD_FILE_CHANGED_DURING_READ',
    );
    return {
      dataset,
      report: {
        sourceId: source.id,
        translationKey: metadata.key,
        version: metadata.version,
        rawSha256,
        metadataSha256,
        schema,
        columns,
        indexes: [],
        encoding: 'UTF-8',
        integrity: 'ok',
        foreignKeyErrors: 0,
        totalRows: rows.length,
        alignedReferences: references.size,
        missing: 0,
        duplicates: 0,
        unexpectedReferences: 0,
        emptyTranslations: 0,
        nonemptyFootnotes,
        emptyFootnotes: rows.length - nonemptyFootnotes,
        numericTextMarkers: markers,
        numericNoteMarkers: markers,
        markerMismatches: 0,
        publisherInDatabase: null,
        translatorInDatabase: null,
        versionInDatabase: null,
        copyrightInDatabase: null,
        versionBinding:
          'Founder acquisition and retained official list; no embedded database version or provider signature',
        canonicalTextPreservation:
          'Exact SQLite TEXT bytes verified against fatal UTF-8 decoding; no trimming or normalization',
        publicationEligible: false,
        imported: false,
      },
    };
  } finally {
    db.close();
  }
}
