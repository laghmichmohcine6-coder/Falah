import { parseTanzil } from './ingest.ts';
import { validateQuranProfile } from './records.ts';
import { validateSchema } from './schema.ts';
import {
  decodeUtf8,
  requireCondition,
  safeTextTree,
  sha256,
} from './safety.ts';
import type { Artifact, QuranProfile, Source } from './types.ts';

// A preflight is evidence for review, never an import or an approval.
export function inspectTanzil(
  bytes: Uint8Array,
  source: Source,
  profile: QuranProfile,
) {
  requireCondition(
    profile &&
      Array.isArray(profile.surahs) &&
      Array.isArray(profile.surahAyahCounts) &&
      profile.surahs.length === 114 &&
      profile.surahAyahCounts.length === 114 &&
      profile.surahAyahCounts.every(
        (n) => Number.isSafeInteger(n) && n > 0 && n <= 286,
      ) &&
      profile.surahAyahCounts.reduce((a, b) => a + b, 0) === 6236 &&
      profile.surahs.every(
        (s, i) =>
          s &&
          s.number === i + 1 &&
          typeof s.arabicName === 'string' &&
          s.arabicName.length > 0 &&
          (s.transliteration === null ||
            typeof s.transliteration === 'string') &&
          (s.englishName === null || typeof s.englishName === 'string'),
      ),
    'INVALID_ACQUISITION_PROFILE',
  );
  const artifact: Artifact = {
    datasetVersion: '1.1',
    sha256: sha256(bytes),
    byteLength: bytes.length,
    format: 'tanzil-pipe-v1',
    officialUrl: 'https://tanzil.net/download/',
    acquiredAt: '2026-11-26',
    expectedRecords: 6350,
    profile,
    notices: [],
  };
  requireCondition(
    profile.coverage === 'complete' &&
      profile.expectedSurahs === 114 &&
      profile.expectedAyahs === 6236 &&
      profile.numbering === 'kufi-6236' &&
      profile.script === 'uthmani',
    'SELECTED_QURAN_PROFILE_REQUIRED',
  );
  const text = decodeUtf8(bytes);
  requireCondition(!text.includes('\uFFFD'), 'REPLACEMENT_CHARACTER_REJECTED');
  const dataset = parseTanzil(text, source, artifact);
  validateSchema(dataset, 'dataset');
  safeTextTree(dataset);
  validateQuranProfile(dataset.records, profile);
  const ayahs = dataset.records.filter((r) => r.kind === 'ayah');
  let chapter = 1,
    verse = 1;
  for (const ayah of ayahs) {
    requireCondition(
      ayah.surahNumber === chapter && ayah.ayahNumber === verse,
      'RAW_VERSE_ORDER_INVALID',
    );
    requireCondition(
      /[\u064b-\u065f\u0670\u06d6-\u06ed]/u.test(ayah.exactArabicText),
      'DIACRITICS_MISSING',
    );
    if (verse === profile.surahAyahCounts[chapter - 1]) {
      chapter++;
      verse = 1;
    } else verse++;
  }
  // Preserve the entire original file. This observation does not certify the notice's completeness.
  const noticeLines = text
    .split(/\r?\n/)
    .filter((line) => line.startsWith('#'));
  const notice = noticeLines.join('\n');
  requireCondition(
    /Tanzil Quran Text/i.test(notice) &&
      /Copyright/i.test(notice) &&
      /Creative Commons Attribution 3\.0/i.test(notice) &&
      /CHANGING IT IS NOT ALLOWED/i.test(notice),
    'TANZIL_NOTICE_REQUIRED',
  );
  const basmala = ayahs[0].exactArabicText;
  const firstVerses = ayahs.filter((r) => r.ayahNumber === 1);
  const prefixMatches = firstVerses.filter(
    (r) => r.surahNumber !== 9 && r.exactArabicText.startsWith(basmala),
  ).length;
  return {
    purpose: 'acquisition-preflight-only',
    synthetic: source.synthetic,
    imported: false,
    publicationEligible: false,
    sourceId: source.id,
    declaredRelease: '1.1',
    releaseIndependentlyAuthenticated: false,
    sha256: artifact.sha256,
    byteLength: bytes.length,
    surahs: 114,
    ayahs: ayahs.length,
    utf8: 'PASS',
    sequence: 'PASS',
    canonicalText: 'PRESERVED_WITHOUT_NORMALIZATION',
    notice: {
      commentLines: noticeLines.length,
      completenessReview: 'PENDING',
      originalFileMustBeRetained: true,
    },
    basmala: {
      firstAyahSha256: sha256(basmala),
      chapterOpeningPrefixMatches: prefixMatches,
      tawbahStartsWithFirstAyah: firstVerses
        .find((r) => r.surahNumber === 9)!
        .exactArabicText.startsWith(basmala),
      conventionReview: 'PENDING',
      policy:
        'Never insert, remove, split or renumber Basmala; retain supplied verse fields.',
    },
    authenticity: 'NOT ESTABLISHED BY LOCAL CHECKSUM',
    scholarlyReview: 'PENDING',
  };
}
