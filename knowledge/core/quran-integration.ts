import path from 'node:path';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { inspectTanzil } from './acquisition.ts';
import { tanzilProfileFromXml } from './tanzil-metadata.ts';
import { parseTanzil } from './ingest.ts';
import { readRowwad } from './quranenc.ts';
import { validateRecordLinks, recordKey } from './records.ts';
import { validateRegistry } from './registry.ts';
import {
  decodeUtf8,
  parseJson,
  readBounded,
  requireCondition,
  safeFile,
  sha256,
  stableJson,
} from './safety.ts';
import type { Artifact, Ayah, Registry } from './types.ts';

export const acquiredQuranFiles = [
  {
    file: 'quran-uthmani.txt',
    byteLength: 1396684,
    sha256: '7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326',
  },
  {
    file: 'quran-data.xml',
    byteLength: 77234,
    sha256: '8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a',
  },
  {
    file: 'quranenc-en-list.json',
    byteLength: 2552,
    sha256: '7ac57322e76abe106c4d30dee5462f9ae798998fda4b6fc9e00dde7bfe45d145',
  },
  {
    file: 'english_rwwad.sqlite',
    byteLength: 1277952,
    sha256: '9ec339776c3a2bdab7dbd922d99ffd14a9e0699d62fca98741207ae73916524a',
  },
] as const;
export function verifyAcquiredQuranFiles(incoming: string) {
  return acquiredQuranFiles.map((item) => {
    const filename = safeFile(incoming, item.file, [
      '.txt',
      '.xml',
      '.json',
      '.sqlite',
    ]);
    const bytes = readBounded(filename);
    requireCondition(
      bytes.length === item.byteLength && sha256(bytes) === item.sha256,
      'ACQUIRED_FILE_MISMATCH_STOP',
    );
    return { ...item, filename, bytes };
  });
}
export function inspectQuranIntegration(root: string, registry: Registry) {
  const incoming = path.join(root, 'knowledge/datasets/incoming');
  const files = verifyAcquiredQuranFiles(incoming);
  const [text, xml, list, sqlite] = files;
  const metadata = tanzilProfileFromXml(xml.bytes);
  const originalProfile = path.join(incoming, 'tanzil-profile.local.json');
  if (existsSync(originalProfile))
    requireCondition(
      stableJson(
        parseJson(
          decodeUtf8(
            readBounded(
              safeFile(incoming, 'tanzil-profile.local.json', ['.json']),
            ),
          ),
        ),
      ) === stableJson(metadata.profile),
      'FOUNDER_PROFILE_METADATA_MISMATCH',
    );
  const proposal = structuredClone(registry);
  const tanzil = proposal.sources.find((s) => s.id === 'tanzil-quran')!;
  const english = proposal.sources.find(
    (s) => s.id === 'quranenc-translations',
  )!;
  requireCondition(tanzil && english, 'QURAN_SOURCE_DOSSIERS_REQUIRED');
  const preflight = inspectTanzil(text.bytes, tanzil, metadata.profile);
  metadata.profile.evidenceIds = ['tanzil-quran-phase-02-2-observation'];
  const notice = Buffer.from(
    (decodeUtf8(text.bytes).match(/^#[^\r\n]*(?:\r?\n|$)/gm) ?? []).join(''),
  );
  requireCondition(
    preflight.notice.commentLines === 28 &&
      /Tanzil Quran Text \(Uthmani, Version 1\.1\)/.test(decodeUtf8(notice)) &&
      /Copyright \(C\) 2007-2026 Tanzil Project/.test(decodeUtf8(notice)),
    'TANZIL_NOTICE_IDENTITY',
  );
  const tanzilNoticeFile = 'tanzil-uthmani-1.1-original-notice.txt';
  tanzil.publisher = 'Tanzil Project';
  tanzil.edition = 'Tanzil Uthmani text 1.1';
  tanzil.datasetVersion = '1.1';
  tanzil.provenance =
    'Founder supplied official Tanzil numbered Uthmani/Hafs download and official XML metadata; exact hashes independently matched locally. No independently published provider checksum or signature established.';
  const artifact: Artifact = {
    datasetVersion: '1.1',
    sha256: text.sha256,
    byteLength: text.byteLength,
    format: 'tanzil-pipe-v1',
    officialUrl: 'https://tanzil.net/download/',
    acquiredAt: statSync(text.filename).birthtime.toISOString().slice(0, 10),
    expectedRecords: 6350,
    profile: metadata.profile,
    notices: [{ file: tanzilNoticeFile, sha256: sha256(notice) }],
    upstreamFiles: [
      { file: xml.file, sha256: xml.sha256, byteLength: xml.byteLength },
    ],
  };
  tanzil.artifacts = [artifact];
  const arabic = parseTanzil(decodeUtf8(text.bytes), tanzil, artifact);
  const ayahs = arabic.records.filter((r): r is Ayah => r.kind === 'ayah');
  const first = ayahs[0].exactArabicText,
    variant = first[0] + '\u0651' + first.slice(1);
  const openings = ayahs.filter(
    (a) => a.ayahNumber === 1 && a.surahNumber !== 9,
  );
  const variants = openings
    .filter((a) => a.exactArabicText.startsWith(variant))
    .map((a) => a.surahNumber);
  requireCondition(
    preflight.basmala.chapterOpeningPrefixMatches === 111 &&
      stableJson(variants) === '[95,97]' &&
      !preflight.basmala.tawbahStartsWithFirstAyah &&
      openings.length === 113,
    'TANZIL_BASMALA_CONVENTION_MISMATCH',
  );
  english.language = ['en'];
  english.title = 'QuranEnc English Translation — Rowwad Translation Center';
  english.author = 'Team of the Rowwad Translation Center';
  english.publisher = null; // Not present in the acquired metadata or database; never invent a publisher.
  english.edition =
    'english_rwwad 1.0.21 (digital dataset version; print edition unspecified)';
  english.datasetVersion = '1.0.21';
  english.datasetLocation =
    'https://quranenc.com/downloads/sqlite/english_rwwad.sqlite';
  english.licenseIdentifier = 'QuranEnc-Conditional-Republication-Terms';
  english.licenseUrl = 'https://quranenc.com/en/pdf';
  english.attribution =
    'Team of the Rowwad Translation Center; QuranEnc.com; english_rwwad version 1.0.21. Retain all source/edition information and footnotes; publisher identity requires confirmation.';
  english.provenance =
    'Founder acquisition script selected english_rwwad 1.0.21 in retained official list and downloaded database_uncompressed_url. Local hashes matched; database has no embedded identity/version/copyright table. No independently signed metadata-to-database binding established.';
  const rowwad = readRowwad(sqlite.filename, list.bytes, ayahs, english);
  const derived = Buffer.from(JSON.stringify(rowwad.dataset, null, 2) + '\n');
  const englishNoticeFile =
    'quranenc-english-rwwad-1.0.21-attribution-pending.txt';
  const englishNotice = Buffer.from(
    `FALAH acquisition evidence — NOT an original publisher copyright notice or legal approval\n${english.attribution}\nOfficial terms: https://quranenc.com/en/pdf\nUnchanged content; publisher and source attribution; visible version; retained document information; report corrections; follow current source editions; suitable presentation.\nOriginal files and source metadata are retained byte-for-byte. No embedded publisher, print edition, version or copyright table exists in the supplied SQLite. Do not infer unrestricted AI, retrieval, external-model or training permission.\n`,
  );
  english.artifacts = [
    {
      datasetVersion: '1.0.21',
      sha256: sha256(derived),
      byteLength: derived.length,
      format: 'falah-json-v1',
      officialUrl: english.datasetLocation,
      acquiredAt: statSync(sqlite.filename)
        .birthtime.toISOString()
        .slice(0, 10),
      expectedRecords: 6236,
      profile: null,
      notices: [{ file: englishNoticeFile, sha256: sha256(englishNotice) }],
      upstreamFiles: [
        {
          file: sqlite.file,
          sha256: sqlite.sha256,
          byteLength: sqlite.byteLength,
        },
        { file: list.file, sha256: list.sha256, byteLength: list.byteLength },
      ],
    },
  ];
  for (const source of [tanzil, english]) {
    source.state = 'LICENSE_PENDING';
    source.reviews = {};
    source.reviewNotes.push(
      'Phase 02.2: actual artifact technically inspected; no legal/provenance/technical reviewer decision, scholarly review or publication approval is implied. acquiredAt uses local creation date, not a signed acquisition timestamp.',
    );
    source.limitations.push(
      'Search indexing, retrieval, generative AI, external processing and training remain unapproved.',
    );
    const evidenceId = `${source.id}-phase-02-2-observation`;
    proposal.evidence.push({
      id: evidenceId,
      kind: 'observation',
      url: source.datasetLocation,
      checkedAt: new Date().toISOString().slice(0, 10),
      checkedBy:
        'Codex automated/local technical inspection; not an appointed reviewer',
      summary: `Actual source bytes and structure inspected; all checksums are local/founder agreement, not independent authenticity proof. Selected artifact ${source.artifacts[0].sha256}. Approval gates remain pending.`,
      sourceId: source.id,
      artifactSha256: source.artifacts[0].sha256,
      recordSha256: null,
    });
    source.evidenceIds.push(evidenceId);
    for (const gate of ['license', 'source', 'technical'] as const) {
      const id = `${source.id}-phase-02-2-${gate}-evidence`;
      proposal.evidence.push({
        id,
        kind: gate,
        url: gate === 'license' ? source.licenseUrl : source.datasetLocation,
        checkedAt: new Date().toISOString().slice(0, 10),
        checkedBy:
          'Codex evidence preparation; no reviewer decision or professional qualification claimed',
        summary:
          gate === 'license'
            ? `Published conditional terms and supplied source notices inspected for artifact ${source.artifacts[0].sha256}; obligations and missing metadata in Phase 02.2 report. Not legal approval.`
            : gate === 'source'
              ? `Founder attests official acquisition; original four SHA-256 hashes match; metadata/version binding is an acquisition claim without independently signed/provider checksums. Artifact ${source.artifacts[0].sha256}.`
              : `Automated exact-text/UTF-8/schema/reference/count/citation checks pass for artifact ${source.artifacts[0].sha256}; detailed evidence in phase-02.2-quran-validation.json. A genuinely assigned technical reviewer must separately accept scope/results.`,
        sourceId: source.id,
        artifactSha256: source.artifacts[0].sha256,
        recordSha256: null,
      });
      source.evidenceIds.push(id);
    }
  }
  const all = [...arabic.records, ...rowwad.dataset.records],
    map = new Map(all.map((r) => [recordKey(r), r]));
  const knownIds = new Set(all.map((r) => r.id)),
    topics = new Set(proposal.topics.map((t) => t.id));
  for (const record of all)
    validateRecordLinks(
      record,
      (id, version) => map.get(`${id}@${version}`),
      (id) => proposal.sources.find((s) => s.id === id),
      knownIds,
      topics,
    );
  validateRegistry(proposal);
  const manifest = {
    phase: '02.2',
    purpose: 'technical-validation-and-review-proposal',
    imported: false,
    publicationEligible: false,
    acquisition:
      'Founder acquired; originals matched locally; no repeated download',
    files: files.map(({ file, byteLength, sha256 }) => ({
      file,
      byteLength,
      sha256,
      founderHashMatch: true,
    })),
    metadata: {
      version: metadata.metadataVersion,
      copyright: metadata.copyright,
      license: metadata.license,
      founderProfileMatches: existsSync(originalProfile),
    },
    tanzil: {
      ...preflight,
      basmala: {
        ...preflight.basmala,
        technicalConvention:
          'PASS — official Tanzil explanation matches actual structure',
        variantSurahs: variants,
        variantCodepoint: 'U+0651 after initial U+0628',
        countedOpenings: 113,
        officialDocumentation: 'https://tanzil.net/docs/a_note_on_bismillah',
        scholarlyReview: 'PENDING',
      },
      notice: {
        ...preflight.notice,
        all28LinesInspected: true,
        sha256: sha256(notice),
        preservedFile: tanzilNoticeFile,
        copyrightYearInAcquiredFile: '2007-2026',
        copyrightYearOnWebLicensePage: '2007-2021',
        legalReview: 'PENDING',
      },
    },
    rowwad: rowwad.report,
    prepared: {
      surahs: 114,
      ayahs: 6236,
      translations: 6236,
      citationsValidated: all.reduce((sum, r) => sum + r.citations.length, 0),
      translationEnvelope: 'english-rwwad-1.0.21.falah.json',
      translationEnvelopeSha256: sha256(derived),
      translationEnvelopeBytes: derived.length,
    },
    approvals: {
      legal: 'PENDING',
      provenance: 'PENDING',
      technical: 'PENDING_REVIEWER_DECISION',
      scholarly: 'PENDING',
      publication: 'BLOCKED',
      aiRetrieval: 'BLOCKED',
    },
    missingMetadata: [
      'Rowwad publisher identity and print edition absent from acquired files; confirmation required before source approval',
    ],
  };
  return {
    manifest,
    proposal,
    arabic,
    english: rowwad.dataset,
    derived,
    notices: [
      { file: tanzilNoticeFile, bytes: notice },
      { file: englishNoticeFile, bytes: englishNotice },
    ],
  };
}

// Immutable preparation outputs: existing different content is an error, never overwritten.
export function prepareQuranIntegration(root: string, registry: Registry) {
  const result = inspectQuranIntegration(root, registry);
  const put = (relative: string, bytes: Uint8Array) => {
    const parts = relative.split('/');
    let folder = root;
    for (const part of parts.slice(0, -1)) {
      folder = path.join(folder, part);
      if (!existsSync(folder)) mkdirSync(folder);
      requireCondition(
        !lstatSync(folder).isSymbolicLink() && lstatSync(folder).isDirectory(),
        'UNSAFE_PREPARATION_OUTPUT',
      );
    }
    const file = path.join(root, relative);
    if (existsSync(file))
      requireCondition(
        !lstatSync(file).isSymbolicLink() &&
          sha256(readFileSync(file)) === sha256(bytes),
        'PREPARED_OUTPUT_CONFLICT',
      );
    else writeFileSync(file, bytes, { flag: 'wx' });
  };
  put(
    'knowledge/datasets/incoming/english-rwwad-1.0.21.falah.json',
    result.derived,
  );
  for (const notice of result.notices)
    put(`knowledge/registry/notices/${notice.file}`, notice.bytes);
  for (const key of ['sources', 'evidence', 'reviewers', 'topics'] as const)
    put(
      `.local/knowledge/registry-generations/quran-02-2/${key}.json`,
      Buffer.from(JSON.stringify(result.proposal[key], null, 2) + '\n'),
    );
  put(
    'knowledge/manifests/phase-02.2-quran-preparation.json',
    Buffer.from(JSON.stringify(result.manifest, null, 2) + '\n'),
  );
  return result.manifest;
}
