import type { Citation, Dataset, Hadith, KnowledgeRecord } from './types.ts';
import { citationLocator, primaryCitation } from './records.ts';
import {
  requireCondition,
  stableJson,
  parseJson,
  decodeUtf8,
} from './safety.ts';
import { validateSchema } from './schema.ts';

// Internal source-independent contract. This is NOT a verified HadeethEnc file adapter.
export function validateHadithDataset(dataset: Dataset): void {
  const categories = dataset.hadithCategories ?? [];
  requireCondition(categories.length <= 10000, 'TOO_MANY_HADITH_CATEGORIES');
  const map = new Map(categories.map((c) => [`${c.language}:${c.id}`, c]));
  requireCondition(map.size === categories.length, 'DUPLICATE_HADITH_CATEGORY');
  for (const category of categories) {
    requireCondition(
      category.sourceId === dataset.sourceId &&
        category.datasetVersion === dataset.datasetVersion,
      'HADITH_CATEGORY_SOURCE_MISMATCH',
    );
    const visited = new Set<string>([category.id]);
    let parent = category.parentId;
    while (parent !== null) {
      requireCondition(!visited.has(parent), 'HADITH_CATEGORY_CYCLE');
      visited.add(parent);
      const target = map.get(`${category.language}:${parent}`);
      requireCondition(target, 'HADITH_CATEGORY_PARENT_MISSING');
      parent = target.parentId;
    }
  }
  const identities = new Set<string>();
  for (const record of dataset.records) {
    if (record.kind !== 'hadith' || !record.sourceContent) continue;
    const content = record.sourceContent;
    const key = stableJson([
      record.sourceId,
      record.datasetVersion,
      content.namespace,
      content.providerId,
      record.language,
    ]);
    requireCondition(
      !identities.has(key),
      'DUPLICATE_HADITH_PROVIDER_IDENTIFIER',
    );
    identities.add(key);
    requireCondition(
      record.language === 'ar'
        ? record.arabicText !== null &&
            record.englishTranslation === null &&
            content.originalHadith === null
        : record.language === 'en' &&
            record.englishTranslation !== null &&
            record.arabicText === null,
      'HADITH_LANGUAGE_FIELDS_MIXED',
    );
    requireCondition(
      new Set(content.categoryIds).size === content.categoryIds.length,
      'DUPLICATE_HADITH_CATEGORY_ASSIGNMENT',
    );
    for (const id of content.categoryIds)
      requireCondition(
        map.has(`${record.language}:${id}`),
        'HADITH_CATEGORY_REFERENCE_MISSING',
      );
    content.benefits.forEach((b, i) =>
      requireCondition(b.ordinal === i + 1, 'HADITH_BENEFIT_ORDER_INVALID'),
    );
    for (const grade of record.gradings)
      if (grade.classification && grade.classification !== 'unspecified')
        requireCondition(
          grade.language && grade.classificationReference,
          'HADITH_CLASSIFICATION_NOT_DOCUMENTED',
        );
  }
}
export function hadithDevelopmentFlags(record: Hadith): string[] {
  const flags: string[] = [];
  if (!record.sourceContent) return flags;
  if (record.sourceNumber === null || record.collection === null)
    flags.push('HADITH_ORIGINAL_REFERENCE_UNRESOLVED');
  if (
    record.gradings.length === 0 ||
    record.gradings.some(
      (g) =>
        !g.classification ||
        g.classification === 'unspecified' ||
        g.classification === 'other' ||
        !g.authority ||
        !g.reference ||
        !g.classificationReference,
    )
  )
    flags.push('HADITH_GRADING_UNRESOLVED');
  if (
    record.gradings.some((g) =>
      ['weak', 'fabricated', 'disputed'].includes(g.classification ?? ''),
    )
  )
    flags.push('HADITH_WEAK_FABRICATED_OR_DISPUTED');
  if (record.language === 'en' && record.sourceContent.originalHadith === null)
    flags.push('HADITH_TRANSLATION_UNALIGNED');
  return flags;
}
export function requireHadithEvidenceEligibility(record: Hadith): void {
  requireCondition(
    record.sourceContent &&
      hadithDevelopmentFlags(record).length === 0 &&
      record.gradings.length > 0 &&
      record.gradings.every(
        (g) => g.classification === 'sahih' || g.classification === 'hasan',
      ),
    'HADITH_EVIDENCE_NOT_ELIGIBLE',
  );
}
export function hadithComponentCitation(
  record: Hadith,
  component: NonNullable<Citation['component']>,
  ordinal?: number,
): Citation {
  const citation = primaryCitation(record);
  citation.component = component;
  if (ordinal !== undefined) citation.benefitOrdinal = ordinal;
  citation.id = `${record.id}:citation:${component}${ordinal === undefined ? '' : ':' + ordinal}`;
  citation.locator = {
    ...citationLocator(record),
    component,
    ...(ordinal === undefined ? {} : { benefitOrdinal: ordinal }),
  };
  if (component === 'explanation' && record.sourceContent?.explanation) {
    citation.locator.componentSourceUrl =
      record.sourceContent.explanation.sourceUrl;
    if (record.sourceContent.explanation.authority !== null)
      citation.locator.componentAuthority =
        record.sourceContent.explanation.authority;
  }
  if (component === 'benefit') {
    const benefit = record.sourceContent?.benefits.find(
      (b) => b.ordinal === ordinal,
    );
    if (benefit) citation.locator.componentSourceUrl = benefit.sourceUrl;
  }
  return citation;
}
export function hadithSummary(dataset: Dataset) {
  validateHadithDataset(dataset);
  const records = dataset.records.filter(
    (r): r is Hadith => r.kind === 'hadith',
  );
  const count = (predicate: (r: Hadith) => boolean) =>
    records.filter(predicate).length;
  return {
    synthetic: dataset.synthetic,
    hadithRecords: records.length,
    arabic: count((r) => r.language === 'ar'),
    english: count((r) => r.language === 'en'),
    arabicExplanations: count(
      (r) => r.language === 'ar' && !!r.sourceContent?.explanation,
    ),
    englishExplanations: count(
      (r) => r.language === 'en' && !!r.sourceContent?.explanation,
    ),
    benefits: records.reduce(
      (n, r) => n + (r.sourceContent?.benefits.length ?? 0),
      0,
    ),
    categoryLabels: dataset.hadithCategories?.length ?? 0,
    missingOriginalReferences: count(
      (r) => r.collection === null || r.sourceNumber === null,
    ),
    unpairedEnglish: count(
      (r) => r.language === 'en' && !r.sourceContent?.originalHadith,
    ),
    rawGradingStatements: records.reduce((n, r) => n + r.gradings.length, 0),
    unresolvedGradings: count((r) =>
      hadithDevelopmentFlags(r).includes('HADITH_GRADING_UNRESOLVED'),
    ),
    quarantined: records
      .filter((r) => hadithDevelopmentFlags(r).length)
      .map((r) => ({ id: r.id, flags: hadithDevelopmentFlags(r) })),
    imported: false,
    publicEligible: false,
    aiEligible: false,
  };
}
export interface HadithSourceAdapter {
  readonly sourceId: string;
  readonly verifiedFormat: string;
  parse(originals: ReadonlyMap<string, Uint8Array>): Dataset;
}
export function parseHadithEnvelope(bytes: Uint8Array): Dataset {
  const data = parseJson(decodeUtf8(bytes));
  validateSchema(data, 'dataset');
  validateHadithDataset(data as Dataset);
  return data as Dataset;
}
export function alignedArabic(
  record: Hadith,
  getRecord: (id: string, version: string) => KnowledgeRecord | undefined,
): Hadith | undefined {
  const link = record.sourceContent?.originalHadith;
  if (!link) return undefined;
  const original = getRecord(link.recordId, link.version);
  requireCondition(
    original?.kind === 'hadith' &&
      original.language === 'ar' &&
      original.sourceContent &&
      record.sourceContent &&
      original.sourceContent.namespace === record.sourceContent.namespace &&
      original.sourceContent.providerId === record.sourceContent.providerId,
    'HADITH_TRANSLATION_ALIGNMENT_INVALID',
  );
  return original;
}
