# Phase 02.2 — real Quran verification and translation integration

Executed 2026-11-26. Zero budget; no new packages, repeated downloads, frontend redesign, corpus submission to external AI, deployment or GitHub push. Existing SQLite/registry/import/citation/review implementation reused. **Technical verification and adapter preparation PASS; persistent real import remains BLOCKED by genuine review requirements.**

## Acquisition and independently calculated local integrity

| Original file           | Bytes     | Independently recalculated local SHA-256                           | Founder hash comparison |
| ----------------------- | --------- | ------------------------------------------------------------------ | ----------------------- |
| `quran-uthmani.txt`     | 1,396,684 | `7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326` | PASS                    |
| `quran-data.xml`        | 77,234    | `8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a` | PASS                    |
| `quranenc-en-list.json` | 2,552     | `7ac57322e76abe106c4d30dee5462f9ae798998fda4b6fc9e00dde7bfe45d145` | PASS                    |
| `english_rwwad.sqlite`  | 1,277,952 | `9ec339776c3a2bdab7dbd922d99ffd14a9e0699d62fca98741207ae73916524a` | PASS                    |

The first supplied QuranEnc hash is the API list JSON; the second is the SQLite file. Four actual originals are retained unchanged under `knowledge/datasets/incoming/`. These calculations establish agreement with founder-supplied files, not independent religious authenticity. Provenance is the founder's official-acquisition attestation plus retained official metadata and the existing acquisition script. No authenticated transport transcript, provider-signed manifest or independently published provider checksum was supplied. No source file was downloaded again.

## Arabic Quran verification

PASS: 114 sequential surahs, 6,236 ordered/unique ayah references, individual XML chapter counts, no missing/duplicate references, strict UTF-8 and diacritic presence. Every parsed canonical field is compared exactly with the acquired numbered text; no text trimming, normalization, spelling changes, insertion, splitting or renumbering. Source metadata was independently extracted from the actual XML and agrees with the founder-derived local profile. Metadata version is 1.0, root copyright `(C) 2008-2009 Tanzil.info`, license declaration `cc-by` without an explicit version. Metadata starts/counts total 6,236; Quran text notice identifies Uthmani version 1.1. The [official Medina documentation](https://tanzil.net/docs/medina_mushaf) describes Tanzil's Hafs basis. This is not a FALAH scholarly authenticity certification.

### Basmala observation resolved technically

The [official Tanzil Bismillah note](https://tanzil.net/docs/a_note_on_bismillah) explains that the opening of al-Fatihah is numbered 1:1, other openings are retained on the first numbered ayah's line, and surah 9 has no opening Basmala. It specifically documents an additional shadda at the beginnings of surahs 95 and 97. The acquired file has **111 exact first-ayah-prefix matches**, plus **two variant-prefix matches at 95 and 97**, and no such opening at 9:1: 113 observed openings in total. The difference is U+0651 following initial U+0628. This explains the reported count; it is not an error requiring repair. The comparison pattern is diagnostic only and never replaces stored source text. Broader religious interpretation/recitation and publication review remain for qualified reviewers.

### Full original notice

All **28** copyright-comment lines were inspected. The exact comment block, including original line endings and trailing spaces, is preserved at `knowledge/registry/notices/tanzil-uthmani-1.1-original-notice.txt`, SHA-256 `72493509d507314f60c018fd33aa57d9064a0de42be8926745e4953f59925c62`; the complete original file also remains intact. The acquired notice carries copyright **2007–2026**; the [web license example](https://tanzil.net/docs/Text_License) still shows **2007–2021**. We record this difference and preserve the supplied block rather than changing its dates. Published conditions identify CC BY 3.0 while expressly requiring unchanged text, source attribution/link and reproduction of the full notice in copies and substantial derivatives. Full legal acceptance remains PENDING, including metadata attribution/version scope. No original notice was replaced by an AI-written substitute.

## Actual QuranEnc database and metadata

Read-only `node:sqlite` access with extension loading disabled, trusted schema OFF, query_only ON and cell-size checking. No downloaded SQL script executed. Actual schema has one table and no explicit indexes, views, triggers or metadata tables:

```sql
CREATE TABLE "translations" (
  "id" INTEGER NOT NULL,
  "sura" INTEGER,
  "aya" INTEGER,
  "translation" TEXT,
  "footnotes" TEXT,
  PRIMARY KEY("id")
);
```

The integer primary key aliases SQLite rowid; sura/aya have no declared unique constraint. Integrity check returns `ok`. Foreign-key check has zero errors, but this provider DB declares no foreign keys; alignment is established separately by the adapter, not inferred from that empty result. Encoding is UTF-8. The adapter explicitly checks this actual five-column layout and rejects unexpected schema objects/layout changes.

The retained API list contains **three English translation metadata entries**. Exactly one is `english_rwwad`, version **1.0.21**, direction `ltr`, language `en`, title `English Translation - Rowwad Translation Center`. Its exact retained description identifies the Rowwad team and cooperation with Rabwah Dawah Association, the Islamic Content Service Association in Languages, and IslamHouse. Its structured URL is `https://quranenc.com/downloads/sqlite/english_rwwad.sqlite`. Other list entries are retained as metadata in the entire original file and were not ingested as translations. The SQLite has no embedded translation key, translator, publisher, edition, version or copyright metadata table. The version binding is founder acquisition plus retained official list, not an independently signed DB version. Publisher is left **null**. The known digital dataset version is named explicitly; no print edition is invented.

## Translation and footnote verification

| Check                                        | Actual result                  |
| -------------------------------------------- | ------------------------------ |
| SQLite translation rows                      | 6,236                          |
| Unique aligned Arabic references             | 6,236                          |
| Source-specific IDs                          | 1–6,236, unique and sequential |
| Missing / duplicate / unexpected references  | 0 / 0 / 0                      |
| Empty/null translation text                  | 0                              |
| Nonempty exact footnote fields               | 2,216                          |
| Empty exact footnote fields                  | 4,020                          |
| Numeric text markers / matching note markers | 2,640 / 2,640                  |
| Marker relationship mismatches               | 0                              |
| Validated citations across prepared records  | 18,822                         |

Each SQLite translation/footnote string is checked against its UTF-8 BLOB representation and retained exactly, including bracketed explanatory words, numeric footnote markers, punctuation, whitespace and empty note strings. Only numeric bracket markers are treated as footnote references; other brackets remain source content. No rewrites, retranslation, summaries, stripping or HTML conversion. Arabic and English are distinct records linked by source-specific references and exact Arabic version. Original SQLite IDs, sura/aya, translation key, raw DB SHA-256 and metadata SHA-256 are preserved in `Translation.sourceReference` and full immutable payload checksums. Citations expose the original locator plus exact linked Arabic version.

## Prepared artifacts versus persistent data

Prepared source-specific translation envelope: `knowledge/datasets/incoming/english-rwwad-1.0.21.falah.json`, **15,813,878 bytes**, SHA-256 `b8900686b73f338f1b564bd52f5b592aba47a3797377e2d7da676fdd2d3abdc6`. This is a clearly identified FALAH-derived envelope, not an official provider download. Original data fields remain exact. It fits the existing 32 MiB limit. The existing `falah-json-v1` ingestion path is reused.

Prepared registry proposal: `.local/knowledge/registry-generations/quran-02-2/` with the existing four registry JSON files; no reviewers or approvals added. Base registry/default SQLite generation preserved. The proposal pins Arabic original text/XML and the English derived envelope/original SQLite/API-list hashes, exact notices, known edition/author fields, missing publisher and independent legal/source/technical evidence observations. Gate evidence is not a review decision. All source states remain LICENSE_PENDING. No second knowledge database or alternative approval model was created.

**Actual persistent religious records remain 0**: surahs 0, ayahs 0, translations 0, hadith 0, tafsir 0, education 0, published 0, AI-retrieval eligible 0. The 114 + 6,236 + 6,236 values describe validated in-memory/prepared data and the future authorized target, not imported SQLite rows. Real tests use no fake human approvals and do not insert real records into persistent or synthetic-fixture stores. Unauthorized imports are rejected before writes; temporary metadata-only memory stores test gates. Authorized import/idempotency/late rollback are exercised with synthetic fixtures only until real approval exists.

## Permissions and reviews

| Use                       | Tanzil acquired Arabic                                   | QuranEnc Rowwad                                                        |
| ------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Local storage             | Conditional published grant; artifact acceptance pending | Conditional general terms; artifact/publisher acceptance pending       |
| Verbatim display          | Conditional attribution/link/notice obligations          | Conditional publisher/source/version/document information              |
| Redistribution            | Conditional unchanged copies/full notice                 | Conditional unchanged text/notes, edition information and presentation |
| Search indexing           | Unverified; not implemented                              | Unverified; not implemented                                            |
| Retrieval                 | Unverified; blocked                                      | Unverified; blocked                                                    |
| Generative AI             | Unverified; blocked                                      | Unverified; blocked                                                    |
| External model processing | Unverified; no corpus sent                               | Unverified; no corpus sent                                             |
| Model training            | Unverified; not performed                                | Unverified; not performed                                              |

The [QuranEnc conditions](https://quranenc.com/en/pdf) also require reporting translation notes/corrections, using current source editions and avoiding inappropriate presentation/advertisements. The [API documentation](https://quranenc.com/ar/home/api/) confirms separate translation/footnotes fields; documentation for AI agents is not an unrestricted corpus AI license. Generated `quranenc-english-rwwad-1.0.21-attribution-pending.txt` is expressly evidence/attribution preparation, **not an original publisher copyright notice**. No original embedded notice was found in the DB. Preserve the original metadata and obtain any applicable edition/publisher information before approval.

Artifact-bound permissions observations: `knowledge/registry/evidence/phase-02.2-permission-observations.json`. Six independent areas remain unapproved: legal, provenance, technical reviewer acceptance, scholarly authenticity, publication, and AI retrieval eligibility. Actual technical measurements PASS; no named professional decision is fabricated. Genuine assigned license/source/technical roles are required before persistent import; scholarly/editorial/publication gates remain mandatory afterward.

## Implementation inventory

- Created `knowledge/core/tanzil-metadata.ts`: bounded, literal source-metadata extractor rejecting DTD/entity/external-resource syntax and validating chapter sequences/counts/start offsets.
- Created `knowledge/core/quranenc.ts`: actual-schema read-only adapter with exact text/notes/marker/reference/UTF-8 verification.
- Created `knowledge/core/quran-integration.ts`: pins all four actual founder hashes, verifies originals, validates Basmala/citations, prepares immutable manifests/envelope/registry proposal without opening a persistent knowledge store.
- Extended core types, records, registry, ingest and safety plus both JSON schemas: source references, original-file dependencies, hash validation/archival, stronger root symlink rejection. Existing migration files unchanged; existing immutable translation_notes table reused. Source reference metadata remains in immutable record payloads; no new parallel table design.
- Extended CLI: `quran-check`, `quran-prepare`, safe registry-generation selection and verify-store checks for archived upstream files.
- Added `tests/knowledge-real.spec.ts` (11 genuine-file tests) and `tests/knowledge-isolation.mjs`; added six synthetic security/provenance/rollback cases to existing tests. Updated package scripts/knowledge tsconfig; dependency lockfile and package versions unchanged. Raw originals/derived data remain excluded from formatting and source distribution; no corpus text is put in public reports/test logs.
- Created `knowledge/manifests/phase-02.2-quran-preparation.json`, `phase-02.2-approval-requirements.json`, permission observations, original/attribution-pending notice files and local report evidence. Documentation files updated as requested, plus knowledge architecture clarification.

## Validation and limitations

See VALIDATION.md and `knowledge/reports/phase-02.2-quran-validation.json` for executed results. Local default SQLite reports integrity `ok`, zero foreign-key errors and zero content/public/retrieval rows. Nine sensitive data/notice/local paths return 403; corpus/backend code is absent from dist. Exact sources/lockfile are preserved by boundary checks. Full native Arabic/manual screen-reader review and formal founder visual approval are not asserted. No new responsive/axe matrix was required for an unchanged frontend; historical results are distinguished from fresh production smoke checks.

Fresh npm audit was attempted once with retries disabled and a bounded timeout; the registry audit endpoint failed. Evidence: `docs/audits/phase-02.2-audit.json`. Status **BLOCKED**, not a new zero-vulnerability finding. No dependency installation occurred. One initial registry-profile check correctly rejected missing profile evidence, which was added as a factual observation without an approval; lint control-character regex findings were fixed without weakening rules. All final checks are reported separately from these resolved development failures.

## Exact remaining founder actions

**Do not repeat acquisition. All four originals are present and hash-matched.** No script/execution-policy change is required. The PowerShell script entry point was disabled in this agent shell, so the existing Node CLI preflight was executed directly instead; the XML/profile was independently checked by the bounded Node extractor.

Read-only checks can be rerun now:

```powershell
Set-Location -LiteralPath 'D:\MOHCINE LAGHMICH\Falah'
npm.cmd run knowledge -- tanzil-check quran-uthmani.txt tanzil-profile.local.json
npm.cmd run knowledge -- quran-check
npm.cmd run test:knowledge:real
npm.cmd run knowledge -- status
```

These commands verify original bytes and prepared data; they do not approve or import content. `quran-prepare` has already been executed, creating the reviewed-proposal files listed below. It is idempotent only while those immutable preparation outputs agree. It refuses to overwrite changed outputs. Do not rerun acquisition or format the source files.

The remaining requirements are decisions and missing metadata, not more downloads:

1. Assign genuine people for `license_reviewer`, `source_verifier`, and `technical_reviewer`, with actual names, role scope and qualification evidence. No real actors are currently registered. Accept or resolve the provenance limitation: founder-attested official acquisition plus matched local hashes is not a provider signature or independent authenticity certification. Verify complete Tanzil notice conditions (including the source metadata's unversioned `cc-by` declaration), selected download options and the acquired notice's 2026 copyright year versus the web page's 2021 example. Do not change the original notice to match the web example.
2. Confirm Rowwad's publisher/distributor identity and required attribution from an authoritative edition/source statement. The API title/description establishes the translator team and cooperation, not an explicit publisher or print edition. No invented publisher is supplied to make the gate pass. A print edition may remain explicitly unspecified if the license/source reviewers accept the named digital release, but `Source.publisher` and its supporting evidence must genuinely be resolved before ingestion. The prepared generated attribution file is clearly labeled as evidence, **not an original publisher notice**. Obtain/retain any applicable original edition information; no corpus re-download is requested.
3. Preserve the prepared proposal and base store. Create a new registry generation for the genuine decisions before initializing a new matching SQLite generation. This uses the existing architecture, not a second database design:

```powershell
$prepared = '.local\knowledge\registry-generations\quran-02-2'
$reviewed = '.local\knowledge\registry-generations\quran-02-2-reviewed'
if (Test-Path -LiteralPath $reviewed) { throw 'Reviewed generation already exists; preserve it and inspect before proceeding.' }
Copy-Item -LiteralPath $prepared -Destination $reviewed -Recurse
```

Before the following commands, update that **reviewed copy** of `reviewers.json` and `evidence.json` with genuine identities/qualifications and actual review evidence. Confirm/correct the source dossier fields supported by evidence; explicitly establish the selected translation's storage conditions/permission in `sources.json` without asserting search/AI/training permissions. Preserve exact artifact hashes and source versions. Existing prepared gate-specific evidence entries describe actual observed facts but do not supply a reviewer's decision. Do not use an observation as fabricated professional qualification. Do not pre-fill source reviews or advance states in JSON. If any metadata/text/license change alters the prepared envelope, recalculate/revalidate and create a fresh review generation; prior artifact-bound decisions cannot be reused.

```powershell
$env:FALAH_KNOWLEDGE_REGISTRY_GENERATION = 'quran-02-2-reviewed'
$env:FALAH_KNOWLEDGE_STORE = 'quran-02-2-reviewed'
npm.cmd run knowledge -- validate-registry
npm.cmd run knowledge -- init
```

The existing `.local/knowledge/falah.sqlite` is retained unchanged in content. Registry-generation selection is restricted to a local safe name; no arbitrary external path is accepted. Do not initialize a generation before its genuine reviewer/evidence configuration is complete; configuration hashes are pinned on initialization.

Only after the named reviewers actually approve ingestion, record **each source's separate decisions** with the existing commands. The variables below must be real IDs already registered in that generation. They are intentionally not populated with invented identities:

```powershell
# Set these three variables to the genuinely registered IDs before continuing.
if (-not $licenseReviewer -or -not $sourceReviewer -or -not $technicalReviewer) {
  throw 'Genuinely assigned reviewer IDs are required; this is not an automatic approval.'
}
foreach ($sourceId in @('tanzil-quran', 'quranenc-translations')) {
  npm.cmd run knowledge -- source-review $sourceId license $licenseReviewer "${sourceId}-phase-02-2-license-evidence" 'Explicit artifact-bound license and required-notice acceptance'
  if ($LASTEXITCODE -ne 0) { throw 'License review rejected' }
  npm.cmd run knowledge -- source-state $sourceId LICENSE_VERIFIED $licenseReviewer 'Explicit selected-artifact license verification'
  if ($LASTEXITCODE -ne 0) { throw 'License state transition rejected' }
  npm.cmd run knowledge -- source-state $sourceId CONTENT_REVIEW_PENDING $sourceReviewer 'Begin explicit provenance and technical acceptance'
  if ($LASTEXITCODE -ne 0) { throw 'Source transition rejected' }
  npm.cmd run knowledge -- source-review $sourceId source $sourceReviewer "${sourceId}-phase-02-2-source-evidence" 'Accept documented official acquisition provenance and limitations'
  if ($LASTEXITCODE -ne 0) { throw 'Provenance review rejected' }
  npm.cmd run knowledge -- source-review $sourceId technical $technicalReviewer "${sourceId}-phase-02-2-technical-evidence" 'Accept exact-byte integrity numbering alignment and citation results'
  if ($LASTEXITCODE -ne 0) { throw 'Technical review rejected' }
  npm.cmd run knowledge -- source-state $sourceId APPROVED_FOR_INGESTION $technicalReviewer 'Authorize local immutable DRAFT ingestion only'
  if ($LASTEXITCODE -ne 0) { throw 'Ingestion authorization rejected' }
}
```

The license command accepts exact permission/notice conditions; provenance accepts the documented origin limitations; technical accepts the validation results; the last transition authorizes local DRAFT ingestion. **None authorizes scholarly acceptance, public publication or AI retrieval.** If the reviewers do not actually approve, stop here. The current empty reviewer register and pending states intentionally reject these commands.

Only after those genuine decisions, run the exact persistent import commands in the same shell/generation:

```powershell
npm.cmd run knowledge -- import quran-uthmani.txt tanzil-quran 1.1
if ($LASTEXITCODE -ne 0) { throw 'Arabic import failed; do not continue' }
npm.cmd run knowledge -- import english-rwwad-1.0.21.falah.json quranenc-translations 1.0.21
if ($LASTEXITCODE -ne 0) { throw 'Translation import failed' }
npm.cmd run knowledge -- verify-store
npm.cmd run knowledge -- status
```

Arabic goes first because every translation links to its exact Arabic record/version. Expected eventual counts are 114 surahs, 6,236 ayahs and 6,236 translations, all DRAFT. The importer verifies and archives original metadata XML and original Rowwad SQLite/API-list bytes as pinned upstream artifacts alongside its primary raw input. Exact reimports are idempotent; any mismatched upstream hash/size fails closed. Actual persistent import of this real corpus has **not** been executed or authorized in this delivery. Real-corpus successful import/idempotency/rollback remain NOT TESTED until genuine approval; synthetic fixture imports exercise these transaction paths now.

Afterward, scholarly/editorial/publication review remains a separate full workflow. No qualified scholar is assigned. Search indexing, retrieval, generative use, external model processing and training remain unapproved; public/retrieval exports must remain empty. After this phase's decision closure, obtain separate authorization for any later Quran module/Phase 03 work. No Phase 03 feature was started.

## Final acceptance matrix

| Area                                             | Status     | Executed evidence                                                                                                                            |
| ------------------------------------------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Actual file acquisition                          | PASS       | Four original files exist; no download repeated                                                                                              |
| Technical file integrity                         | PASS       | All four sizes/hashes match founder results; originals preserved                                                                             |
| Quran structural/exact-text verification         | PASS       | 114 surahs, 6,236 unique ordered ayahs, XML counts/names, UTF-8/diacritics, full notice and Basmala diagnostics                              |
| Rowwad technical verification                    | PASS       | 6,236 aligned exact translations, 2,216 nonempty note fields, 2,640 matching numeric markers                                                 |
| Actual-schema adapter and manifests              | PASS       | Existing-format envelope and review proposal prepared deterministically                                                                      |
| Strict TypeScript / ESLint / formatting          | PASS       | Existing strict rules retained; immutable raw/generated artifacts excluded from formatting to preserve their serialization/hashes            |
| Automated tests                                  | PASS       | 189 total: 28 Vitest + 7 startup + 77 contrast + 66 synthetic knowledge + 11 genuine knowledge; zero failures/skips                          |
| Production build                                 | PASS       | JS 379.17 kB / 120.65 gzip; CSS 40.18 kB / 12.00 gzip; frontend output unchanged                                                             |
| Production smoke                                 | PASS       | Four en/ar × light/dark cases                                                                                                                |
| Frontend data isolation                          | PASS       | Nine sensitive corpus/notice/local paths denied 403; no knowledge code/data in dist; 21 source files and lockfile preserved against baseline |
| Default persistent SQLite integrity              | PASS       | integrity_check ok, no foreign-key errors, zero religious records                                                                            |
| Real persistent database import                  | BLOCKED    | No genuine artifact-bound license/source/technical reviewer decisions; Rowwad publisher/required attribution unresolved                      |
| Real successful-import idempotency/late rollback | NOT TESTED | Cannot run an authorized real import; synthetic transaction/idempotency/upstream-archive rollback paths PASS                                 |
| Scholarly review                                 | BLOCKED    | No qualified reviewer assigned or endorsement fabricated                                                                                     |
| Public publication                               | BLOCKED    | Zero eligible records; all required human reviews still apply                                                                                |
| AI retrieval                                     | BLOCKED    | No publication eligibility or explicit machine-use permission                                                                                |
| Fresh npm audit                                  | BLOCKED    | Registry audit endpoint error retained; no zero-vulnerability claim                                                                          |

No unresolved executed FAIL remains. These technical results do not establish independent religious authenticity, scholarly approval, formal visual acceptance or full manual accessibility conformance. The remaining decision work is described above; Phase 03 has not begun.
