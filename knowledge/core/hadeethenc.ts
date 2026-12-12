import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import type {
  Dataset,
  Hadith,
  HadithCategory,
  Language,
  Source,
} from './types.ts';
import {
  canonicalChecksum,
  primaryCitation,
  validateRecordLinks,
} from './records.ts';
import { hadithComponentCitation, validateHadithDataset } from './hadith.ts';
import { validateSchema } from './schema.ts';
import {
  decodeUtf8,
  KnowledgeError,
  parseJson,
  readBounded,
  requireCondition,
  sha256,
  stableJson,
  MAX_BYTES,
} from './safety.ts';

export type ProviderRow = Record<string, string | number | null>;
export interface HadeethencRows {
  language: Language;
  rows: ProviderRow[];
  categories: ProviderRow[];
  links: ProviderRow[];
  sha256: string;
}
const columns = {
  ar: [
    'id',
    'title',
    'title_clean',
    'hadeeth',
    'hadeeth_clean',
    'explanation',
    'explanation_clean',
    'hints',
    'words_meanings',
    'grade',
    'attribution',
    'reference',
    'tarteeb',
    'version',
    'current',
  ],
  en: [
    'id',
    'title',
    'hadeeth',
    'explanation',
    'hints',
    'hadeeth_ar',
    'grade',
    'attribution',
    'tarteeb',
    'ar_version',
  ],
};
const id = (value: unknown): string => {
  requireCondition(
    typeof value === 'number' && Number.isSafeInteger(value) && value > 0,
    'HADEETHENC_INVALID_IDENTIFIER',
  );
  return String(value);
};
const text = (value: unknown): string => {
  requireCondition(typeof value === 'string', 'HADEETHENC_INVALID_TEXT_FIELD');
  requireCondition(
    Buffer.byteLength(value) <= 262144,
    'HADEETHENC_TEXT_TOO_LARGE',
  );
  return value;
};
function readRows(file: string, language: Language): HadeethencRows {
  const before = sha256(readBounded(file));
  const db = new DatabaseSync(file, { readOnly: true, allowExtension: false });
  try {
    db.exec(
      'PRAGMA trusted_schema=OFF;PRAGMA query_only=ON;PRAGMA cell_size_check=ON;',
    );
    requireCondition(
      db.prepare('PRAGMA encoding').get()?.encoding === 'UTF-8',
      'HADEETHENC_ENCODING_UNSUPPORTED',
    );
    requireCondition(
      db.prepare('PRAGMA integrity_check').get()?.integrity_check === 'ok',
      'HADITH_SQLITE_INTEGRITY_FAILED',
    );
    const expectedTables = [
      'categories',
      'hadeeths',
      'category_hadeeth',
      'sqlite_sequence',
    ];
    const objects = db.prepare('SELECT type,name,sql FROM sqlite_schema').all();
    requireCondition(
      objects.every(
        (o) =>
          (o.type === 'table' && expectedTables.includes(String(o.name))) ||
          (o.type === 'index' &&
            ['id', 'version', 'tarteeb', 'current'].includes(String(o.name))),
      ),
      'HADEETHENC_SCHEMA_UNEXPECTED',
    );
    const load = (table: string, expected: string[]) => {
      const info = db
        .prepare('SELECT name,type FROM pragma_table_info(?)')
        .all(table);
      requireCondition(
        stableJson(info.map((c) => c.name)) === stableJson(expected),
        'HADEETHENC_COLUMNS_CHANGED',
      );
      const count = Number(
        db.prepare(`SELECT count(*) AS n FROM "${table}"`).get()?.n,
      );
      requireCondition(count > 0 && count <= 25000, 'HADEETHENC_ROW_LIMIT');
      const rows = db
        .prepare(`SELECT * FROM "${table}" ORDER BY rowid`)
        .all() as ProviderRow[];
      // Compare SQLite TEXT bytes against fatal UTF-8 decoding, not a lossy decoder.
      const textColumns = info
        .filter((c) => c.type === 'TEXT')
        .map((c) => String(c.name));
      if (textColumns.length) {
        const raw = db
          .prepare(
            `SELECT ${textColumns.map((c) => `CAST("${c}" AS BLOB) AS "${c}"`).join(',')} FROM "${table}" ORDER BY rowid`,
          )
          .all();
        rows.forEach((row, index) =>
          textColumns.forEach((c) => {
            if (row[c] !== null)
              requireCondition(
                raw[index][c] instanceof Uint8Array &&
                  decodeUtf8(raw[index][c] as Uint8Array) === text(row[c]),
                'HADEETHENC_TEXT_DECODING_CHANGED',
              );
          }),
        );
      }
      requireCondition(
        rows.every((row) =>
          Object.values(row).every(
            (v) =>
              v === null ||
              typeof v === 'string' ||
              (typeof v === 'number' && Number.isSafeInteger(v)),
          ),
        ),
        'HADEETHENC_UNEXPECTED_VALUE',
      );
      return rows;
    };
    const result = {
      language,
      rows: load('hadeeths', columns[language]),
      categories: load('categories', ['id', 'title', 'num', 'parent_id']),
      links: load('category_hadeeth', ['id', 'category_id', 'hadeeth_id']),
      sha256: before,
    };
    requireCondition(
      before === sha256(readBounded(file)),
      'HADITH_ORIGINAL_CHANGED_DURING_INSPECTION',
    );
    return result;
  } finally {
    db.close();
  }
}

// Lossless, in-memory mapping only. This function neither signs permission decisions nor writes a store.
export function adaptHadeethencRows(ar: HadeethencRows, en: HadeethencRows) {
  requireCondition(
    ar.language === 'ar' && en.language === 'en',
    'HADEETHENC_LANGUAGE_ORDER_INVALID',
  );
  const datasetVersion = `snapshot-${sha256(`${ar.sha256}:${en.sha256}`).slice(0, 24)}`;
  const categoryRows: HadithCategory[] = [];
  const records: Hadith[] = [];
  const ids = new Map<string, ProviderRow>();
  const alignment: { providerId: string; reason: string }[] = [];
  const coverage: Record<string, Record<string, number>> = {};
  for (const source of [ar, en]) {
    const localIds = new Set<string>();
    const catIds = new Set(source.categories.map((c) => id(c.id)));
    requireCondition(
      catIds.size === source.categories.length,
      'HADEETHENC_DUPLICATE_CATEGORY',
    );
    const links = new Map<string, string[]>();
    const linkKeys = new Set<string>();
    for (const link of source.links) {
      const hadithId = id(link.hadeeth_id),
        categoryId = id(link.category_id);
      requireCondition(
        catIds.has(categoryId),
        'HADEETHENC_CATEGORY_REFERENCE_INVALID',
      );
      requireCondition(
        !linkKeys.has(`${hadithId}:${categoryId}`),
        'HADEETHENC_DUPLICATE_CATEGORY_LINK',
      );
      linkKeys.add(`${hadithId}:${categoryId}`);
      links.set(hadithId, [...(links.get(hadithId) ?? []), categoryId]);
    }
    categoryRows.push(
      ...source.categories.map((c) => ({
        id: id(c.id),
        parentId: c.parent_id === 0 ? null : id(c.parent_id),
        language: source.language,
        exactTitle: text(c.title),
        sourceId: 'hadeethenc',
        datasetVersion,
        sourceUrl: `https://hadeethenc.com/${source.language}/browse/category/${id(c.id)}`,
      })),
    );
    let benefits = 0,
      benefitFields = 0,
      explanations = 0,
      references = 0,
      grades = 0;
    for (const row of source.rows) {
      const providerId = id(row.id);
      requireCondition(
        !localIds.has(providerId),
        'HADEETHENC_DUPLICATE_IDENTIFIER',
      );
      localIds.add(providerId);
      if (source.language === 'ar') {
        requireCondition(
          row.current === 1,
          'HADEETHENC_NONCURRENT_REVISION_REQUIRES_REVIEW',
        );
        id(row.version);
        ids.set(providerId, row);
      }
      const rawHints =
        row.hints === null || row.hints === ''
          ? []
          : parseJson(text(row.hints));
      requireCondition(
        Array.isArray(rawHints) &&
          rawHints.length <= 1000 &&
          rawHints.every((h) => typeof h === 'string' && h.length > 0),
        'HADEETHENC_BENEFITS_INVALID',
      );
      benefits += rawHints.length;
      if (rawHints.length) benefitFields++;
      const explanation =
        row.explanation === null || row.explanation === ''
          ? null
          : text(row.explanation);
      if (explanation) explanations++;
      if (row.reference) references++;
      if (row.grade) grades++;
      const original = ids.get(providerId);
      let linkOriginal = source.language === 'en' && !!original;
      if (source.language === 'en') {
        if (!original)
          alignment.push({ providerId, reason: 'ARABIC_IDENTIFIER_MISSING' });
        else {
          if (row.ar_version !== original.version) {
            alignment.push({ providerId, reason: 'ARABIC_REVISION_MISMATCH' });
            linkOriginal = false;
          }
          if (row.hadeeth_ar !== original.hadeeth) {
            alignment.push({ providerId, reason: 'ARABIC_TEXT_MISMATCH' });
            linkOriginal = false;
          }
        }
      }
      const sourceUrl = `https://hadeethenc.com/${source.language}/browse/hadith/${providerId}`;
      const record: Hadith = {
        id: `hadeethenc-${source.language}-${providerId}`,
        sourceId: 'hadeethenc',
        datasetVersion,
        version:
          source.language === 'ar' ? `ar-${row.version}` : datasetVersion,
        language: source.language,
        canonicalSha256: '',
        topics: [],
        citations: [],
        kind: 'hadith',
        collection: null,
        book: null,
        chapter: null,
        sourceNumber: null,
        alternativeReferences: [],
        arabicText: source.language === 'ar' ? text(row.hadeeth) : null,
        englishTranslation: source.language === 'en' ? text(row.hadeeth) : null,
        narrator: null,
        edition: null,
        gradings: row.grade
          ? [
              {
                grade: text(row.grade),
                authority: null,
                sourceId: 'hadeethenc',
                reference: sourceUrl,
                notes: null,
                language: source.language,
                classification: 'unspecified',
                classificationReference: null,
              },
            ]
          : [],
        sourceContent: {
          namespace: 'hadeethenc',
          providerId,
          sourceUrl,
          originalHadith:
            linkOriginal && original
              ? {
                  recordId: `hadeethenc-ar-${providerId}`,
                  version: `ar-${original.version}`,
                }
              : null,
          translator: null,
          publisher: null,
          attribution: null,
          explanation:
            explanation === null
              ? null
              : { exactText: explanation, authority: null, sourceUrl },
          benefits: rawHints.map((h, i) => ({
            ordinal: i + 1,
            exactText: h as string,
            sourceUrl,
          })),
          categoryIds: links.get(providerId) ?? [],
          relatedReferences: [],
          providerFields: { ...row },
        },
      };
      requireCondition(
        !!(record.arabicText ?? record.englishTranslation),
        'HADEETHENC_EMPTY_NARRATION',
      );
      record.canonicalSha256 = canonicalChecksum(record);
      record.citations = [
        primaryCitation(record),
        hadithComponentCitation(
          record,
          source.language === 'ar' ? 'hadith' : 'translation',
        ),
      ];
      if (explanation)
        record.citations.push(hadithComponentCitation(record, 'explanation'));
      for (let i = 0; i < rawHints.length; i++)
        record.citations.push(
          hadithComponentCitation(record, 'benefit', i + 1),
        );
      if (record.sourceContent?.originalHadith)
        record.citations.push(
          primaryCitation(
            records.find(
              (r) => r.id === record.sourceContent!.originalHadith!.recordId,
            )!,
          ),
        );
      records.push(record);
    }
    requireCondition(
      [...links.keys()].every((k) => localIds.has(k)),
      'HADEETHENC_HADITH_REFERENCE_INVALID',
    );
    coverage[source.language] = {
      hadithRecords: source.rows.length,
      explanations,
      nonemptyBenefitFields: benefitFields,
      benefits,
      rawGradeFields: grades,
      distinctRawGrades: new Set(source.rows.map((r) => r.grade)).size,
      originalReferenceFields: references,
      attributionFields: source.rows.filter((r) => !!r.attribution).length,
      wordMeaningFields: source.rows.filter((r) => !!r.words_meanings).length,
      embeddedArabicCopies: source.rows.filter((r) => !!r.hadeeth_ar).length,
      distinctArabicRevisionValues: new Set(
        source.rows.map((r) =>
          source.language === 'ar' ? r.version : r.ar_version,
        ),
      ).size,
      unresolvedGradingInterpretations: source.rows.length,
      categories: source.categories.length,
      categoryLinks: source.links.length,
      duplicateIdentifiers: 0,
      invalidCategoryReferences: 0,
      invalidHadithReferences: 0,
      emptyNarrations: 0,
    };
  }
  const dataset: Omit<Dataset, 'records'> & { records: Hadith[] } = {
    schemaVersion: 1,
    sourceId: 'hadeethenc',
    datasetVersion,
    synthetic: false,
    records,
    hadithCategories: categoryRows,
  };
  validateHadithDataset(dataset);
  const envelopeByteLength = Buffer.byteLength(JSON.stringify(dataset));
  let envelopeValidation: string = 'PASS';
  try {
    validateSchema(dataset, 'dataset');
  } catch (error) {
    if (!(error instanceof KnowledgeError)) throw error;
    envelopeValidation = error.code;
  }
  return {
    dataset,
    report: {
      coverage,
      alignment: {
        englishIdentifiers: en.rows.length,
        missingEnglishTranslations: ar.rows.filter(
          (r) => !en.rows.some((e) => e.id === r.id),
        ).length,
        exactLinkedTranslations: records.filter(
          (r) => r.language === 'en' && r.sourceContent?.originalHadith,
        ).length,
        issues: alignment,
        unresolvedEnglishRecords: new Set(alignment.map((a) => a.providerId))
          .size,
      },
      snapshotId: datasetVersion,
      publishedDatasetVersion: null,
      publisher: null,
      translator: null,
      gradingAuthority: null,
      narratorField: null,
      embeddedCopyright: null,
      sourceFieldPreservation: 'EXACT_ALL_PROVIDER_COLUMNS',
      envelopeValidation,
      envelopeByteLength,
      ingestionEnvelopeByteLimit:MAX_BYTES,
      ingestionEnvelopeWithinByteLimit:envelopeByteLength <= MAX_BYTES,
      citationsPrepared: records.reduce((n, r) => n + r.citations.length, 0),
      persistentImportedRecords: 0,
      publicEligibleRecords: 0,
      aiEligibleRecords: 0,
    },
  };
}
export function inspectHadeethencPair(arFile: string, enFile: string) {
  const result = adaptHadeethencRows(
    readRows(arFile, 'ar'),
    readRows(enFile, 'en'),
  );
  const source = parseJson(
    decodeUtf8(
      readBounded(
        fileURLToPath(
          new URL('../registry/candidates/hadeethenc.json', import.meta.url),
        ),
      ),
    ),
  ) as Source;
  requireCondition(
    source.id === 'hadeethenc',
    'HADEETHENC_CANDIDATE_SOURCE_MISSING',
  );
  const map = new Map(
    result.dataset.records.map((r) => [`${r.id}@${r.version}`, r]),
  );
  const knownIds = new Set(result.dataset.records.map((r) => r.id));
  for (const record of result.dataset.records)
    validateRecordLinks(
      record,
      (id, version) => map.get(`${id}@${version}`),
      (id) => (id === source.id ? source : undefined),
      knownIds,
      new Set(),
    );
  return {
    ...result,
    report: {
      ...result.report,
      citationsValidated: result.report.citationsPrepared,
    },
  };
}
