# Phase 02.4 — Hadith knowledge foundation

Date: 2026-11-27. Zero budget. **Source-independent foundation implemented; genuine Hadith acquisition/import remains BLOCKED.** No Quran reimport, public module/API, AI, embeddings, search engine, Tafsir phase, deployment, push or dependency installation.

## Official investigation and exact limitations

The [official HadeethEnc homepage](https://hadeethenc.com/en/home) links Arabic and English SQLite/CSV/Excel downloads and conditional translation download/republication terms. Its [developer link](https://hadeethenc.com/en/home/developers) resolves to [Postman documentation](https://documenter.getpostman.com/view/5211979/TVev3j7q); this browsing interface exposed no usable API schema, and no endpoints were guessed. Both officially linked SQLite downloads returned **HTTP 429**. They were not retried through another client/host, replaced with mirrors or reconstructed from web text.

The [about page](https://hadeethenc.com/en/home/about) describes Arabic compilation, translation, publication and ongoing development. One [official linked item](https://hadeethenc.com/en/browse/hadith/4560) was inspected only to identify distinct narration, translation, classification/reference, explanation, benefits and category sections. Its text was not imported, copied into fixtures or used to infer an export schema, collection-wide authenticity or grading authority. No bulk scrape occurred.

**Actual acquired Hadith files: 0. Actual persistent Hadith imports: 0.** No dataset hash, version, publisher, translator, expected count, SQLite content schema or genuine Arabic-English coverage is invented. The site's copyright footer is not an acquired edition notice. `knowledge/registry/candidates/hadeethenc.json` uses the existing Source contract with LICENSE_PENDING/null unknowns/no artifacts or decisions; the preserved base registry and Quran custody receipts are unchanged.

## Permission scope

Official terms condition translation copying/republication on unchanged content, publisher/source credit, version disclosure and retained version information, correction notification, source updates and suitable presentation. This is observed published evidence, not acceptance of a selected artifact's conditions or an unrestricted license.

| Operation                 | Current finding                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| Original acquisition      | Conditional published download grant observed; current linked downloads rate-limited       |
| Private storage           | Selected-edition conditions/content scope not yet verified                                 |
| Structural validation     | Genuine source scope pending; owned synthetic fixtures permitted                           |
| Local DB import           | BLOCKED pending exact artifacts, conditions, validation and explicit founder authorization |
| Public display            | Conditional translation terms observed; no artifact/publication approval                   |
| Redistribution            | Conditional translation terms observed; exact content scope/conditions unresolved          |
| Search indexing           | Unverified; not performed                                                                  |
| Knowledge retrieval       | Unverified; no eligible corpus                                                             |
| Generative AI             | Unverified; not performed                                                                  |
| External model processing | Unverified; no corpus sent                                                                 |
| Embeddings                | Unverified; not generated                                                                  |
| Training                  | Unverified; not performed                                                                  |

Required publisher/translator/version/notice and scope over original Arabic, explanations, benefits, grading and references must be established from the acquired edition or rights holder. No source reputation, collection title or page-level authenticity label substitutes for this. `docs/HADEETHENC_PERMISSION_INQUIRY.md` is an optional founder draft, **not sent**. The existing QuranEnc inquiry remains founder-sent/pending; no duplicate inquiry or Rowwad import occurred. Machine-readable evidence: `knowledge/registry/evidence/phase-02.4-hadeethenc-research.json` (all twelve operations separately recorded).

## Reused architecture and model changes

No second knowledge system was created. Existing Hadith records gain optional `sourceContent` for provider namespace/ID/URL, exact explanation and ordered benefits, nullable translator/publisher/attribution, category IDs, related source references and a pinned Arabic-record link. Enriched Arabic and English are separate source-bound records. Missing collection/book/number/narrator/edition/authority/reference remain null; missing translation is not generated. Current knowledge validation prioritizes ar/en; backend contracts remain independent of the website language selection so future language expansion does not require frontend options.

Original grading text is retained separately from optional source-documented classification, grading language/authority/reference. Multiple statements preserve disagreement. There is no automatic grade classifier. Weak/fabricated/disputed/other/unspecified or insufficiently sourced evidence is quarantined, and public/AI evidence predicates fail closed. Existing qualified source/content/publication/AI gates remain mandatory. Fixture-only legacy compatibility does not exempt real records.

Migration `005_hadith_source_content.sql` preserves legacy rows while allowing unknown original references and grading authorities; adds immutable original category definitions/links. It was tested on synthetic legacy data. **It was not applied to the existing Quran database.** Explanations/benefits/source metadata use the existing immutable payload/full checksum; locale records retain canonical checksums and original source versions. Component citations explicitly distinguish narration, translation, explanation and numbered benefit; a source explanation cannot validate as a narration quotation. Original source categories are separate from 21 unreviewed editorial topic proposals reusing FALAH's existing taxonomy. No actual source category IDs or mappings were invented.

New source-independent `HadithSourceAdapter`/internal envelope validation are implemented; **no HadeethEnc-specific adapter is claimed verified**. `hadith-inspect` only examines supplied original headers/hashes/SQLite schema safely, with read-only access, extension loading disabled, trusted schema OFF and query_only ON. It executes no downloaded SQL or scripts, reads no guessed content table, and leaves identity/version/counts unverified. ZIP originals are retained without extraction. Bounds and path/symlink/encoding/unsafe-content defenses remain. Internal imports reuse existing checksum, citation, local classification, notice, transaction, idempotency and rollback controls.

## Actual integrity and preservation

Actual Hadith coverage, grading distribution, benefits/categories, missing/duplicate references, encoding and genuine citations are **NOT TESTED**, because no original corpus was acquired. Synthetic fixtures use explicit nonreligious placeholders, never invented prophetic narrations. Development-only content remains ineligible for public/AI export; no real Hadith founder decision was signed or requested prematurely.

The existing Quran DB was only hashed/read as a file, never opened for SQL, reimported or migrated. Before/after SHA-256 `1588c7e16843b7deada452f824253ae6d6c902accb7140e42c73fb783f388c53`, size 18,235,392 bytes and modification timestamp are unchanged. Its founder-confirmed 114 surahs/6,236 ayahs (6,350 records) remain intact. Evidence: `knowledge/reports/phase-02.4-quran-preservation.json`. Production/default data remains separate and contains zero religious records; public and AI eligible records remain zero.

## Necessary founder steps — Hadith only

When normal official access is available (do not bypass/repeatedly retry HTTP 429):

1. Open [official downloads](https://hadeethenc.com/en/home), read Terms and Policies, select **Arabic / العربية → SQLite**. This is the verified linked URL: https://hadeethenc.com/en/browse/download/ar/sqlite . Save the original response unchanged, keeping its provided filename/extension, in `D:\MOHCINE LAGHMICH\Falah\knowledge\datasets\incoming\hadeethenc\ar\`.
2. Select **English → SQLite**, linked at https://hadeethenc.com/en/browse/download/en/sqlite . Save unchanged in `D:\MOHCINE LAGHMICH\Falah\knowledge\datasets\incoming\hadeethenc\en\`. Both destination directories already exist. Retain supplied notices/version metadata and record the actual download date/options. Do not assume a server filename, extension, current version or Hadith count we could not inspect. If the server supplies ZIP, preserve it as ZIP rather than renaming/extracting it automatically. Keep one original dataset per language directory so selection is unambiguous; do not overwrite a prior file.
3. From the existing project, run the exact read-only verification command:

```powershell
npm.cmd run knowledge -- hadith-inspect
```

It records size/hash/header/schema metadata under `knowledge/reports/phase-02.4-original-inspection.json`; it does not import, certify source identity, assign grades or approve rights. Current 32 MiB input bounds apply; oversized/unsupported files are retained and rejected, never truncated. Supply the originals/report for actual field mapping and permission/attribution checks. Only then can a precise artifact-bound founder decision and source-specific adapter/import command be prepared. There is no honest real import command to authorize now. No Quran acquisition/governance step needs repeating.

## Validation, files and next step

Executed checks are in VALIDATION.md. Existing tests remain; new Hadith tests cover schema/language/alignment, exact fields/nulls, grades/differences, component citations, source identity, categories, unsafe input, transaction rollback/idempotency, local/public/AI separation, original-file read-only inspection, candidate metadata and legacy-data migration. Genuine-source success is not claimed. Fresh audit was attempted once with retries disabled; the registry endpoint failed (`docs/audits/phase-02.4-audit.json`), so no fresh zero-vulnerability finding is claimed.

Created `knowledge/core/hadith.ts`, `hadith-inspection.ts`, migration 005, `tests/hadith.spec.ts`, candidate/evidence/topic-proposal files, permission-inquiry draft and this report. Extended existing types/JSON schema/import/records/citation/review modules, CLI, tests/config and relevant documentation; package versions/lockfile and frontend source are unchanged. No public Hadith page/API exists.

Next recommended scope: inspect the two actual official originals, resolve selected-edition conditions, build the actual-schema adapter and request only the precise necessary owner authorization for isolated Hadith development. Qualified scholarly/publication review and intended AI permission remain separate. Phase 03 and Tafsir integration have not begun.

## Final acceptance matrix

| Area                                    | Status            | Meaning                                                                                           |
| --------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------- |
| Official source investigation           | PASS              | Official pages/links and published conditional terms inspected                                    |
| Selected-source permission verification | BLOCKED           | No selected artifacts/version/notices/publisher or intended-use clearance                         |
| Dataset acquisition                     | BLOCKED           | Both verified official download URLs returned HTTP 429; no files acquired                         |
| Actual dataset inspection               | NOT TESTED        | Physical Hadith format/schema/count/version unknown                                               |
| Adapter readiness                       | PASS / NOT TESTED | Source-independent contract and synthetic validation PASS; HadeethEnc-specific adapter NOT TESTED |
| Genuine Arabic-English coverage         | NOT TESTED        | No invented corpus count or translation generation                                                |
| Authenticity metadata                   | PASS / NOT TESTED | Synthetic raw grades/languages/differences/nulls preserved; real gradings NOT TESTED              |
| Citations                               | PASS / NOT TESTED | Synthetic provider/component/cross-language validation PASS; genuine Hadith citations NOT TESTED  |
| Persistent local Hadith import          | BLOCKED           | Actual imports 0; no premature founder signature                                                  |
| Existing Quran                          | PASS              | Exact database hash/bytes/mtime preserved; no SQL open/reimport/migration                         |
| Public / AI eligibility                 | BLOCKED           | Zero eligible real Hadith; all safeguards retained/strengthened                                   |
| Automated tests                         | PASS              | 215 total, including all 198 existing tests plus 17 new; zero failures/skips                      |
| Build / typecheck / lint / formatting   | PASS              | Production assets unchanged; strict checks retained                                               |
| Production smoke / private paths        | PASS              | Four smoke cases and 18 denied paths on both local servers                                        |
| Fresh audit                             | BLOCKED           | Actual registry endpoint error retained                                                           |

No unresolved executed FAIL remains. Required founder action is only the two official original files and the read-only inspection command above. The optional HadeethEnc inquiry is unsent; no duplicate QuranEnc contact. No new religious-content approval or Phase 03 authorization is requested prematurely.
