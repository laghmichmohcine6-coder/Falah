# Phase 02.1 — acquisition and verified import report

Date: 2026-11-26. Budget spent: zero. Phase 02 infrastructure reused; no frontend redesign, new dependencies, external AI processing, deployment or GitHub push.

## Delivery status

**BLOCKED — immediate corpus acquisition/import target remains incomplete.** Direct local acquisition of the official Tanzil download page failed with `EACCES`. The local probe stopped and did not attempt QuranEnc or alternate routes. Evidence: `knowledge/reports/phase-02.1-network.json`. Official documentation was independently readable through the web research tool; this is distinct from obtaining genuine source files locally. Browser access to current Rowwad metadata was unavailable and its browse page returned HTTP 429. No source corpus was reconstructed from web extracts.

| Area                                                                              | Status     | Evidence / result                                                                                                           |
| --------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| Existing SQLite architecture and gated importer                                   | PASS       | Reused; migrations 001/002 preserved, additive 003 for exact translation notes                                              |
| Tanzil published copying/display conditions                                       | PASS       | Official license/download pages inspected; conditional verbatim use, attribution/link and retained notice, no modifications |
| QuranEnc published republication conditions                                       | PASS       | Official PDF index conditions and Arabic API docs inspected; exact selected current edition remains unverified              |
| Source-specific artifact legal/provenance/technical approvals                     | BLOCKED    | No acquired artifacts; no assigned reviewers; no automatic state progression                                                |
| Genuine Arabic corpus acquisition/import                                          | BLOCKED    | No original file available locally                                                                                          |
| Genuine English corpus acquisition/import                                         | BLOCKED    | Current metadata and official structured file unavailable locally                                                           |
| Real Quran 114/6236 integrity, Basmala convention, diacritics and original notice | NOT TESTED | No real Quran file; synthetic tests are infrastructure evidence only                                                        |
| Real Rowwad verse alignment and exact footnotes                                   | NOT TESTED | No real translation file                                                                                                    |
| Synthetic rejection, immutability, citation and transaction tests                 | PASS       | Existing knowledge suite plus new intake/footnote tests                                                                     |
| Scholarly authenticity review                                                     | BLOCKED    | No qualified reviewers assigned or fabricated                                                                               |
| Public publication / AI retrieval eligibility                                     | BLOCKED    | Zero eligible records; machine-use permissions unresolved                                                                   |

## Official evidence and selected targets

- **Tanzil:** [license](https://tanzil.net/docs/Text_License), [download](https://tanzil.net/download/), [download documentation](https://tanzil.net/docs/download), [Medina Mushaf basis](https://tanzil.net/docs/medina_mushaf), [metadata](https://tanzil.net/docs/Quran_Metadata). The text download page documents version **1.1**, February 2021; metadata has its own **1.0** version. Target: full Uthmani/Hafs, UTF-8 pipe-numbered text. Official material describes Hafs/Medina provenance; no file has been independently authenticated. Preserve every copyright comment and link to Tanzil with attribution. Do not change text or silently normalize canonical storage. Selected option details are the acquisition plan below, not a claim about an acquired artifact.
- **QuranEnc Rowwad:** [official translation index/terms](https://quranenc.com/en/pdf), [API documentation](https://quranenc.com/ar/home/api/), [official Rowwad PDF location, used only to corroborate identity](https://quranenc.com/downloads/pdf/english_rwwad.pdf). Key **english_rwwad** is corroborated by official material; current API version, publisher/edition metadata, checksum and structured file are **unverified**. The index names Rowwad Translation Center and cooperation with Rabwah Dawah Association, the Islamic Content Service Association in Languages, and IslamHouse; this does not establish a selected edition's publisher field. Do not use an old PDF version as the current database version. Conditional republication requires unchanged content, publisher/source attribution, visible version and retained document information, notifying corrections, following current editions and suitable presentation. API verse responses separate translation and footnotes; preserve both and their markers. No PDF extraction performed.
- **HadeethEnc:** [official homepage/downloads/terms](https://hadeethenc.com/en/home), [official developer entry](https://hadeethenc.com/en/home/developers). Arabic/English CSV, Excel and SQLite options are visible. Conditional translation republication terms require unchanged content, attribution, version preservation, corrections/updates and suitable presentation. Exact selected edition and scope over Arabic, gradings and other fields still need verification. No dataset acquired; candidate observation only.

Detailed machine-readable observations, eight separate permission categories and six separate unassigned approval records: `knowledge/registry/evidence/acquisition-2026-11-26.json`. These supplement the existing registry and are explicitly not an alternative approval system. All eleven authoritative source dossiers remain LICENSE_PENDING, with zero registered artifacts and zero assigned reviewers. Published general terms do not by themselves satisfy the existing artifact-bound approval workflow.

## Actual acquired files, versions, counts and checksums

**Actual acquired corpus files: none. Actual imported records: 0.** Surahs 0; ayahs 0; translations 0; hadith 0; tafsir 0; education 0; published 0; retrieval-eligible 0. There is no authentic dataset version or corpus SHA-256 to report. Do not substitute a planned version or the checksum of research notes. Original copyright-notice preservation against an actual file is NOT TESTED. Production SQLite integrity_check is `ok`; foreign_key_check has zero errors. Native Node SQLite remains the local database; large/raw files remain outside the frontend bundle.

## Permission scope

| Selected target      | Local storage                                        | Verbatim display | Redistribution | Search indexing | Retrieval  | Generative AI | External model processing | Training   |
| -------------------- | ---------------------------------------------------- | ---------------- | -------------- | --------------- | ---------- | ------------- | ------------------------- | ---------- |
| Tanzil               | Conditional published grant                          | Conditional      | Conditional    | Unresolved      | Unresolved | Unresolved    | Unresolved                | Unresolved |
| QuranEnc Rowwad      | Conditional general grant; edition pending           | Conditional      | Conditional    | Unresolved      | Unresolved | Unresolved    | Unresolved                | Unresolved |
| HadeethEnc candidate | Conditional translation grant; edition/scope pending | Conditional      | Conditional    | Unresolved      | Unresolved | Unresolved    | Unresolved                | Unresolved |

Unresolved is not permission. No corpus was sent to an external model. No embeddings, generation, retrieval inference, training or normalization was implemented. Existing retrieval/AI export gates remain fail-closed. Technical prefix comparisons do not establish scholarly authenticity or select between religious interpretations of Basmala numbering.

## Prioritized acquisition plan

1. Tanzil Arabic and official metadata: obtain originals, inspect full notice/options and numbering, register immutable artifact and genuine scoped decisions; import DRAFT with the existing transaction pipeline.
2. QuranEnc English Rowwad: obtain current metadata and official SQLite, verify publisher/edition/notes and rights; inspect the untrusted database read-only with extension loading/trusted schema disabled; design a source-specific mapping from the actual layout, then independently import and validate every verse against Arabic. Never execute a downloaded SQL dump.
3. HadeethEnc: next structured candidate after permission scope and edition/version verification. Preserve original collection references, sourced grading authorities and differences. No automatic authenticity grades.
4. [Sunnah.com developers](https://sunnah.com/developers): rechecked official page describes a keyed partial API; offline dump remains described as unavailable. A code repository license does not license translations/data. Founder may separately request scoped rights; no message or key request sent.
5. [Dorar](https://dorar.net/): exact structured dataset permissions unresolved; attempted detail page unavailable. [King Fahd Complex](https://qurancomplex.gov.sa/): selected digital edition, attribution and redistribution/machine-use scope remain unresolved from Phase 02 research. No new clearance claimed.
6. Tafsir Ibn Kathir, al-Tabari and al-Sa'di: keep prior institutional candidates; verify modern edition, transcription, publisher and translation rights individually. Historical authorship is insufficient. [IslamHouse official portal](https://islamhouse.com/en/main/) was rechecked and links developer tools, but each educational work still needs its own author/edition/license and review. No whole-site scraping.

## Implementation and file inventory

- Created `knowledge/core/acquisition.ts`: pure Tanzil preflight through existing parser/schema/profile checks, byte hashing, ordered references, diacritics/notice diagnostics and non-approving Basmala observations.
- Modified `scripts/knowledge/cli.ts`: `tanzil-check <text.txt> <profile.json>` runs before database creation and cannot approve/import/publish.
- Created `scripts/knowledge/check-tanzil.ps1`: bounded local files, safe XML parsing, official metadata-to-profile extraction and offline preflight.
- Created `scripts/knowledge/acquire-quranenc.ps1`: founder-only official metadata-driven SQLite acquisition; no retries/mirrors/overwrite. Network execution NOT TESTED here.
- Modified `knowledge/core/types.ts`, `knowledge/core/ingest.ts`, `knowledge/schemas/dataset.schema.json`; added `knowledge/migrations/003_translation_notes.sql`: optional exact source notes separately stored with immutable triggers and full-record hash protection. Translation text/primary citation remain separate. Existing migration checksums preserved.
- Extended `tests/knowledge.spec.ts`: eight new tests, explicitly synthetic full-size structures, rejection paths, separate exact immutable notes, idempotency and non-approving dossiers.
- Created acquisition observation/network reports above. Refreshed existing local verification reports. No real raw/processed/manifests created.
- Updated SOURCE_REGISTRY.md, SOURCE_LICENSES.md, DATA_INGESTION.md, KNOWLEDGE_BASE_PLAN.md, PHASE_02_REPORT.md, VALIDATION.md, ROADMAP.md, DATA_SCHEMA.md and README.md; this report is `docs/PHASE_02_1_ACQUISITION_REPORT.md`.

## Validation

Executed results: strict TypeScript PASS; ESLint PASS; 172 automated tests PASS (28 Vitest, 7 startup, 77 contrast, 60 knowledge); content/220 translations PASS; production build PASS; four production smoke cases PASS; PowerShell syntax PASS; full formatting PASS. See VALIDATION.md for the complete matrix. The unchanged responsive/axe matrix was not rerun in this acquisition-only phase; earlier Phase 02 results remain historical. Source/lockfile/bundle boundary check confirms all 21 frontend files preserved relative to the existing baseline (only the pre-existing Tailwind source scope differs from the older Phase 01 baseline), lockfile unchanged, four sensitive route requests denied with 403 and no knowledge code/data in dist. Existing frontend tests preserved; no assertions weakened. New PowerShell scripts pass syntax parsing; live acquisition and end-to-end real-file preflight remain NOT TESTED. The script option/metadata compatibility is intentionally checked against the actual files when supplied.

Security audit: BLOCKED by the known registry/network restrictions; no new dependency was added. Previous founder-executed zero-vulnerability audit remains historical, not a fresh result. Founder visual approval and complete manual accessibility review remain outstanding. Phase 03 was not started; no public corpus or AI readiness is claimed.

## Founder acquisition steps (run outside the restricted agent network)

Work from `D:\MOHCINE LAGHMICH\Falah`. Keep every downloaded byte, full notice and edition-information file. Do not paste verse text into an editor or re-save it with a different encoding.

1. Open [Tanzil official download](https://tanzil.net/download/). Select **Uthmani**, full diacritics, **Text (with aya numbers)** (the required data shape is `surah|ayah|text`, UTF-8). Include pause marks, sajdah signs, rub-el-hizb signs and tatweel below superscript alefs; leave sequential tanweens off. If the current form does not offer these exact options, stop and capture the actual form rather than substituting another text type. Record all selected options and the release shown (currently documented as text 1.1, February 2021). Accept the official terms after reading them. Save the complete file, including its copyright comments, as `knowledge/datasets/incoming/quran-uthmani.txt`.
2. From [official Quran Metadata](https://tanzil.net/docs/Quran_Metadata), download its XML link: [quran-data.xml](https://tanzil.net/res/text/metadata/quran-data.xml). Save unchanged as `knowledge/datasets/incoming/quran-data.xml`. This metadata release is separately documented as 1.0. Save a copy of the source terms and a screenshot/text record of the download options alongside the acquisition evidence; these are not replaced by our paraphrase. Then run:

```powershell
Set-Location -LiteralPath 'D:\MOHCINE LAGHMICH\Falah'
.\scripts\knowledge\check-tanzil.ps1
```

This offline command securely parses XML with DTD/external resolution disabled, derives a local profile, and invokes the existing CLI's `tanzil-check`. It checks 114/6236 counts, individual source-metadata chapter counts, sequences, UTF-8, diacritic presence, notice markers and exact unmodified verse fields. It reports the observed Basmala prefixes without deleting, prepending or renumbering them. The original files remain unchanged; SHA-256 hashes are printed. Reports are written to `knowledge/reports/tanzil-preflight-<sha256>.json`. A retained profile is reused only if metadata agrees. A local hash is not independent authenticity proof. Basmala convention and complete notice must still be reviewed against the actual distribution.

3. For Rowwad, inspect [QuranEnc's current conditions](https://quranenc.com/en/pdf) and [official API documentation](https://quranenc.com/ar/home/api/). Run the supplied founder-only acquisition script:

```powershell
.\scripts\knowledge\acquire-quranenc.ps1
```

It fetches `https://quranenc.com/api/v1/translations/list/en/` into `knowledge/datasets/incoming/quranenc-en-list.json`, requires exactly `english_rwwad`, a current version and Rowwad identity, then follows only the response's HTTPS `quranenc.com` `database_uncompressed_url` ending in `.sqlite`. Output: `knowledge/datasets/incoming/english_rwwad.sqlite`. It stops on errors/redirects and never retries, overwrites an acquisition, extracts PDFs, or requests `without_footnotes_symbols=1`. Preserve metadata, edition notices and terms with the database. If that field is absent, use the current official download page to obtain its uncompressed SQLite file; do not guess a URL or switch to a mirror. Stop on 429 and wait for normal access. Acquisition commands are provided for the founder; they were not executed here because local network access is denied.

Return these four original files for inspection. Rowwad's actual table layout, footnote representation, current edition and 6236-reference alignment must be verified before a source-specific adapter is approved. Downloading is not importing.

## Exact gated import command

Once the acquired Arabic artifact has been registered with its actual SHA-256/byte length, full checksummed notice, selected metadata/profile, exact edition and real artifact-bound legal/provenance/technical decisions, the existing import command is:

```powershell
npm.cmd run knowledge -- import quran-uthmani.txt tanzil-quran 1.1
npm.cmd run knowledge -- verify-store
npm.cmd run knowledge -- status
```

These import commands are **currently blocked by the existing approval gates**. A preflight never registers reviewers, changes a source state or creates religious records. Do not run invented reviewer IDs or mark scholarship complete to unlock ingestion. Register genuine reviewer responsibilities and evidence through the existing source-review/source-state workflow in DATA_INGESTION.md. Preserve the prior SQLite store when making a reviewed registry generation change; see KNOWLEDGE_ARCHITECTURE.md. Imported records start DRAFT. Public publication still requires scholarly, editorial and publication approvals. There is no honest direct SQLite-to-translation import command yet: its actual upstream schema has not been acquired. After an exact, reviewed mapping, the existing `falah-json-v1` pipeline will handle translations, exact footnotes and citations independently of Arabic text. Do not feed a SQLite file to the JSON importer.
