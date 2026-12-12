import { requireCondition, sha256, stableJson } from './safety.ts';
import { alignedArabic } from './hadith.ts';
import type {
  Citation,
  KnowledgeRecord,
  QuranProfile,
  Source,
} from './types.ts';

export function exactText(record: KnowledgeRecord): string {
  switch (record.kind) {
    case 'ayah':
      return record.exactArabicText;
    case 'translation':
      return record.translatedText;
    case 'hadith':
      return stableJson({
        arabicText: record.arabicText,
        englishTranslation: record.englishTranslation,
      });
    case 'tafsir':
      return record.originalExcerpt;
    case 'education':
      return record.mainContent;
    case 'surah':
      return stableJson({
        arabicName: record.arabicName,
        transliteration: record.transliteration,
        englishName: record.englishName,
      });
  }
}
export const canonicalChecksum = (record: KnowledgeRecord): string =>
  sha256(exactText(record));
export const recordKey = (
  record: Pick<KnowledgeRecord, 'id' | 'version'>,
): string => `${record.id}@${record.version}`;
export function citationLocator(record: KnowledgeRecord): Citation['locator'] {
  switch (record.kind) {
    case 'surah':
      return { surahNumber: record.surahNumber, numbering: record.numbering };
    case 'ayah':
      return {
        surahNumber: record.surahNumber,
        ayahNumber: record.ayahNumber,
        numbering: record.numbering,
        script: record.script,
      };
    case 'translation':
      return {
        ayahId: record.ayahId,
        translator: record.translator,
        edition: record.edition,
        language: record.language,
        ...(record.sourceReference
          ? {
              sourceKey: record.sourceReference.key,
              sourceRecordId: record.sourceReference.recordId,
              surahNumber: record.sourceReference.surahNumber,
              ayahNumber: record.sourceReference.ayahNumber,
            }
          : {}),
      };
    case 'hadith': {
      const locator: Citation['locator'] = {};
      for (const field of [
        'collection',
        'book',
        'sourceNumber',
        'edition',
      ] as const)
        if (record[field] !== null) locator[field] = record[field];
      if (record.sourceContent)
        Object.assign(locator, {
          providerNamespace: record.sourceContent.namespace,
          providerId: record.sourceContent.providerId,
          language: record.language,
          sourceUrl: record.sourceContent.sourceUrl,
        });
      return locator;
    }
    case 'tafsir':
      return {
        workTitle: record.workTitle,
        author: record.author,
        edition: record.edition,
        pageReference: record.pageReference,
        startAyahId: record.startAyahId,
        endAyahId: record.endAyahId,
      };
    case 'education':
      return {
        title: record.title,
        author: record.author,
        version: record.version,
      };
  }
}
export function primaryCitation(record: KnowledgeRecord): Citation {
  return {
    id: `${record.id}:citation`,
    kind: record.kind,
    sourceId: record.sourceId,
    datasetVersion: record.datasetVersion,
    recordId: record.id,
    recordVersion: record.version,
    locator: citationLocator(record),
    exactExcerpt: null,
  };
}
export function validateCitation(
  citation: Citation,
  getRecord: (id: string, version: string) => KnowledgeRecord | undefined,
  getSource: (id: string) => Source | undefined,
): void {
  const target = getRecord(citation.recordId, citation.recordVersion);
  requireCondition(
    getSource(citation.sourceId) && target,
    'CITATION_TARGET_MISSING',
  );
  requireCondition(
    target.sourceId === citation.sourceId &&
      target.datasetVersion === citation.datasetVersion &&
      target.kind === citation.kind,
    'CITATION_SOURCE_OR_VERSION_MISMATCH',
  );
  const expectedLocator = citationLocator(target);
  let componentText: string | null | undefined;
  if (citation.component) {
    requireCondition(
      ['hadith', 'translation', 'explanation', 'benefit'].includes(
        citation.component,
      ),
      'CITATION_COMPONENT_INVALID',
    );
    requireCondition(
      target.kind === 'hadith',
      'CITATION_COMPONENT_KIND_MISMATCH',
    );
    expectedLocator.component = citation.component;
    if (citation.component === 'benefit') {
      requireCondition(
        Number.isSafeInteger(citation.benefitOrdinal) &&
          citation.benefitOrdinal! > 0,
        'CITATION_BENEFIT_ORDINAL_REQUIRED',
      );
      expectedLocator.benefitOrdinal = citation.benefitOrdinal!;
      componentText = target.sourceContent?.benefits.find(
        (b) => b.ordinal === citation.benefitOrdinal,
      )?.exactText;
      const benefit = target.sourceContent?.benefits.find(
        (b) => b.ordinal === citation.benefitOrdinal,
      );
      if (benefit) expectedLocator.componentSourceUrl = benefit.sourceUrl;
    } else {
      requireCondition(
        citation.benefitOrdinal === undefined,
        'CITATION_UNEXPECTED_BENEFIT_ORDINAL',
      );
      componentText =
        citation.component === 'explanation'
          ? target.sourceContent?.explanation?.exactText
          : citation.component === 'translation'
            ? target.englishTranslation
            : target.arabicText;
      if (
        citation.component === 'explanation' &&
        target.sourceContent?.explanation
      ) {
        expectedLocator.componentSourceUrl =
          target.sourceContent.explanation.sourceUrl;
        if (target.sourceContent.explanation.authority !== null)
          expectedLocator.componentAuthority =
            target.sourceContent.explanation.authority;
      }
    }
    requireCondition(
      componentText !== null && componentText !== undefined,
      'CITATION_COMPONENT_MISSING',
    );
  } else
    requireCondition(
      citation.benefitOrdinal === undefined,
      'CITATION_UNEXPECTED_BENEFIT_ORDINAL',
    );
  requireCondition(
    stableJson(citation.locator) === stableJson(expectedLocator),
    'CITATION_LOCATOR_MISMATCH',
  );
  if (citation.exactExcerpt !== null) {
    // An excerpt belongs to a single exact field, never to serialized JSON metadata.
    const texts = citation.component
      ? [componentText!]
      : target.kind === 'hadith'
        ? [target.arabicText, target.englishTranslation]
        : [exactText(target)];
    requireCondition(
      texts.some(
        (text) => text !== null && text.includes(citation.exactExcerpt!),
      ),
      'CITATION_EXCERPT_MISMATCH',
    );
  }
}
export function validateRecordLinks(
  record: KnowledgeRecord,
  getRecord: (id: string, version: string) => KnowledgeRecord | undefined,
  getSource: (id: string) => Source | undefined,
  knownIds: Set<string>,
  topicIds: Set<string>,
): void {
  const source = getSource(record.sourceId);
  requireCondition(
    source && source.language.includes(record.language),
    'RECORD_LANGUAGE_NOT_REGISTERED',
  );
  if (record.kind === 'translation' || record.kind === 'tafsir')
    requireCondition(
      record.licenseIdentifier === source.licenseIdentifier,
      'LICENSE_METADATA_MISMATCH',
    );
  if (
    record.kind === 'translation' ||
    record.kind === 'hadith' ||
    record.kind === 'tafsir'
  )
    requireCondition(
      record.edition === source.edition,
      'EDITION_METADATA_MISMATCH',
    );
  requireCondition(
    record.canonicalSha256 === canonicalChecksum(record),
    'CANONICAL_CHECKSUM_MISMATCH',
  );
  requireCondition(
    record.topics.every((id) => topicIds.has(id)),
    'UNKNOWN_RECORD_TOPIC',
  );
  requireCondition(
    record.citations.some(
      (c) =>
        c.recordId === record.id &&
        c.recordVersion === record.version &&
        c.sourceId === record.sourceId,
    ),
    'PRIMARY_CITATION_REQUIRED',
  );
  requireCondition(
    new Set(record.citations.map((c) => c.id)).size === record.citations.length,
    'DUPLICATE_CITATION_ID',
  );
  for (const citation of record.citations)
    validateCitation(citation, getRecord, getSource);
  const ayah = (id: string, version: string) => {
    const target = getRecord(id, version);
    requireCondition(target?.kind === 'ayah', 'AYAH_REFERENCE_MISSING');
    return target;
  };
  if (record.kind === 'surah' || record.kind === 'ayah')
    requireCondition(record.language === 'ar', 'QURAN_LANGUAGE_MISMATCH');
  if (record.kind === 'translation') {
    const target = ayah(record.ayahId, record.ayahVersion);
    if (record.sourceReference) {
      requireCondition(
        record.sourceReference.surahNumber === target.surahNumber &&
          record.sourceReference.ayahNumber === target.ayahNumber,
        'TRANSLATION_SOURCE_REFERENCE_MISMATCH',
      );
      const originals =
        source.artifacts.find((a) => a.datasetVersion === record.datasetVersion)
          ?.upstreamFiles ?? [];
      requireCondition(
        originals.some(
          (a) => a.sha256 === record.sourceReference!.rawDatasetSha256,
        ) &&
          originals.some(
            (a) => a.sha256 === record.sourceReference!.metadataSha256,
          ),
        'TRANSLATION_PROVENANCE_ARTIFACT_MISMATCH',
      );
    }
    requireCondition(record.language === 'en', 'TRANSLATION_LANGUAGE_MISMATCH');
  }
  if (record.kind === 'hadith') {
    if (record.sourceContent) {
      const hosts = [source.officialWebsite, source.datasetLocation]
        .filter((u): u is string => u !== null)
        .map((u) => new URL(u).hostname);
      requireCondition(
        [
          record.sourceContent.sourceUrl,
          ...(record.sourceContent.explanation
            ? [record.sourceContent.explanation.sourceUrl]
            : []),
          ...record.sourceContent.benefits.map((b) => b.sourceUrl),
        ].every((url) => hosts.includes(new URL(url).hostname)),
        'HADITH_SOURCE_URL_UNREGISTERED',
      );
    }
    requireCondition(
      record.arabicText !== null || record.englishTranslation !== null,
      'HADITH_TEXT_MISSING',
    );
    for (const grade of record.gradings)
      requireCondition(getSource(grade.sourceId), 'UNKNOWN_GRADING_SOURCE');
    for (const reference of record.alternativeReferences)
      requireCondition(
        getSource(reference.sourceId),
        'UNKNOWN_NUMBERING_SOURCE',
      );
    const original = alignedArabic(record, getRecord);
    if (original)
      requireCondition(
        record.citations.some(
          (c) =>
            c.recordId === original.id &&
            c.recordVersion === original.version &&
            !c.component,
        ),
        'HADITH_ARABIC_CITATION_REQUIRED',
      );
  }
  if (record.kind === 'tafsir') {
    const start = ayah(record.startAyahId, record.startAyahVersion),
      end = ayah(record.endAyahId, record.endAyahVersion);
    requireCondition(
      start.numbering === end.numbering && start.script === end.script,
      'TAFSIR_CONVENTION_MISMATCH',
    );
    requireCondition(
      start.surahNumber < end.surahNumber ||
        (start.surahNumber === end.surahNumber &&
          start.ayahNumber <= end.ayahNumber),
      'TAFSIR_RANGE_REVERSED',
    );
  }
  if (record.kind === 'education') {
    for (const id of [
      ...record.relatedQuran,
      ...record.relatedHadith,
      ...record.relatedContent,
    ])
      requireCondition(knownIds.has(id), 'RELATED_RECORD_MISSING');
    for (const id of record.relatedQuran)
      requireCondition(
        record.citations.some((c) => c.recordId === id && c.kind === 'ayah'),
        'RELATED_QURAN_CITATION_REQUIRED',
      );
    for (const id of record.relatedHadith)
      requireCondition(
        record.citations.some((c) => c.recordId === id && c.kind === 'hadith'),
        'RELATED_HADITH_CITATION_REQUIRED',
      );
    for (const revision of record.revisionHistory)
      if (revision.previousRecordId)
        requireCondition(
          knownIds.has(revision.previousRecordId),
          'REVISION_TARGET_MISSING',
        );
    requireCondition(
      record.revisionHistory.some(
        (revision) => revision.version === record.version,
      ),
      'REVISION_VERSION_MISSING',
    );
    // Review identity is established only by trusted review events, never imported claims.
    requireCondition(
      record.reviewer === null && record.reviewDate === null,
      'IMPORTED_REVIEW_CLAIM_REJECTED',
    );
  }
}
export function naturalKey(record: KnowledgeRecord): string {
  const key =
    record.kind === 'surah'
      ? { number: record.surahNumber, numbering: record.numbering }
      : record.kind === 'ayah'
        ? {
            number: record.surahNumber,
            ayah: record.ayahNumber,
            numbering: record.numbering,
            script: record.script,
          }
        : record.kind === 'translation'
          ? {
              ayahId: record.ayahId,
              language: record.language,
              translator: record.translator,
              edition: record.edition,
            }
          : record.kind === 'hadith'
            ? record.sourceContent
              ? {
                  namespace: record.sourceContent.namespace,
                  providerId: record.sourceContent.providerId,
                  language: record.language,
                }
              : {
                  collection: record.collection,
                  book: record.book,
                  number: record.sourceNumber,
                  edition: record.edition,
                  ...(!record.sourceNumber || !record.collection
                    ? { id: record.id }
                    : {}),
                }
            : record.kind === 'tafsir'
              ? {
                  work: record.workTitle,
                  edition: record.edition,
                  start: record.startAyahId,
                  end: record.endAyahId,
                  page: record.pageReference,
                }
              : { id: record.id };
  return stableJson({
    sourceId: record.sourceId,
    datasetVersion: record.datasetVersion,
    kind: record.kind,
    key,
  });
}
export function validateQuranProfile(
  records: KnowledgeRecord[],
  profile: QuranProfile | null,
): void {
  const ayahs = records.filter((r) => r.kind === 'ayah'),
    surahs = records.filter((r) => r.kind === 'surah');
  if (ayahs.length === 0 && surahs.length === 0) return;
  requireCondition(profile, 'QURAN_PROFILE_REQUIRED');
  requireCondition(
    ayahs.length === profile.expectedAyahs &&
      surahs.length === profile.expectedSurahs,
    'QURAN_COUNT_MISMATCH',
  );
  const orderedSurahs = [...surahs].sort(
    (a, b) => a.surahNumber - b.surahNumber,
  );
  for (let index = 0; index < profile.expectedSurahs; index++) {
    const chapter = orderedSurahs[index],
      metadata = profile.surahs[index],
      number = metadata.number;
    requireCondition(
      chapter.surahNumber === number &&
        chapter.ayahCount === profile.surahAyahCounts[index] &&
        chapter.numbering === profile.numbering,
      'SURAH_SEQUENCE_OR_COUNT_MISMATCH',
    );
    requireCondition(
      chapter.arabicName === metadata.arabicName &&
        chapter.transliteration === metadata.transliteration &&
        chapter.englishName === metadata.englishName,
      'SURAH_METADATA_MISMATCH',
    );
    const verses = ayahs
      .filter((ayah) => ayah.surahNumber === number)
      .sort((a, b) => a.ayahNumber - b.ayahNumber);
    requireCondition(
      verses.length === profile.surahAyahCounts[index],
      'AYAH_COUNT_MISMATCH',
    );
    for (let i = 0; i < verses.length; i++)
      requireCondition(
        verses[i].ayahNumber === i + 1 &&
          verses[i].numbering === profile.numbering &&
          verses[i].script === profile.script,
        'AYAH_SEQUENCE_OR_CONVENTION_MISMATCH',
      );
  }
}

// Derived discovery text only; callers must check normalization permissions.
// Never call this to populate a canonical religious-text field.
export function normalizedSearchText(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/gu, '')
    .replace(/[أإآٱ]/gu, 'ا')
    .toLowerCase()
    .replace(/\s+/gu, ' ')
    .trim();
}
