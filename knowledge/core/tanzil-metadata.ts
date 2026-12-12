import { decodeUtf8, requireCondition, safeTextTree } from './safety.ts';
import type { QuranProfile } from './types.ts';

// A bounded extractor for Tanzil's literal metadata grammar, not a general XML engine.
// It never resolves DTDs, entities, includes, namespaces, scripts or external resources.
function attributes(text: string): Record<string, string> {
  const result: Record<string, string> = {};
  let remaining = text;
  while (remaining.trim()) {
    const match = /^\s+([A-Za-z][A-Za-z0-9_-]*)="([^"<>]*)"/.exec(remaining);
    requireCondition(
      match && !Object.hasOwn(result, match[1]),
      'INVALID_METADATA_ATTRIBUTES',
    );
    requireCondition(
      !match[2].includes('&') &&
        ![...match[2]].some((c) => c.codePointAt(0)! <= 31),
      'UNSUPPORTED_METADATA_ENTITY',
    );
    result[match[1]] = match[2];
    remaining = remaining.slice(match[0].length);
  }
  return result;
}
export function tanzilProfileFromXml(bytes: Uint8Array): {
  profile: QuranProfile;
  metadataVersion: string;
  copyright: string;
  license: string;
} {
  const text = decodeUtf8(bytes);
  requireCondition(
    !/<!|&/u.test(text) && !text.includes('\0'),
    'UNSAFE_METADATA_XML',
  );
  requireCondition(
    (text.match(/<\?xml\b/g) ?? []).length <= 1 &&
      !text.replace(/^\uFEFF?<\?xml\s[^?]*\?>\s*/, '').includes('<?'),
    'UNSAFE_METADATA_XML',
  );
  const root = /<quran(\s[^<>]*)>/.exec(text);
  requireCondition(
    root && text.trimEnd().endsWith('</quran>'),
    'METADATA_ROOT_REQUIRED',
  );
  const meta = attributes(root[1]);
  requireCondition(
    meta.type === 'metadata' &&
      meta.version === '1.0' &&
      meta.copyright &&
      meta.license,
    'METADATA_IDENTITY_MISMATCH',
  );
  const sections = [...text.matchAll(/<suras\b[^<>]*>([\s\S]*?)<\/suras>/g)];
  requireCondition(sections.length === 1, 'METADATA_SURAS_SECTION_REQUIRED');
  const rows = [...sections[0][1].matchAll(/<sura(\s[^<>]*?)\s*\/>/g)];
  requireCondition(
    rows.length === 114 &&
      sections[0][1].replace(/<sura\s[^<>]*?\s*\/>/g, '').trim() === '',
    'METADATA_SURAH_COUNT',
  );
  let start = 0;
  const counts: number[] = [];
  const surahs = rows.map((row, index) => {
    const a = attributes(row[1]);
    requireCondition(
      a.index === String(index + 1) &&
        /^[1-9]\d*$/.test(a.ayas) &&
        a.start === String(start) &&
        a.name &&
        a.tname &&
        a.ename,
      'METADATA_SEQUENCE_INVALID',
    );
    const count = Number(a.ayas);
    requireCondition(count <= 286, 'METADATA_AYAH_RANGE');
    counts.push(count);
    start += count;
    return {
      number: index + 1,
      arabicName: a.name,
      transliteration: a.tname,
      englishName: a.ename,
    };
  });
  requireCondition(start === 6236, 'METADATA_NUMBERING_MISMATCH');
  safeTextTree(surahs);
  return {
    metadataVersion: meta.version,
    copyright: meta.copyright,
    license: meta.license,
    profile: {
      numbering: 'kufi-6236',
      script: 'uthmani',
      coverage: 'complete',
      expectedSurahs: 114,
      expectedAyahs: 6236,
      surahAyahCounts: counts,
      evidenceIds: [],
      surahs,
    },
  };
}
