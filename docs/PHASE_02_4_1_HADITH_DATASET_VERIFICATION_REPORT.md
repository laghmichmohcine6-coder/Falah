# Phase 02.4.1 — HadeethEnc archive and SQLite verification

Verified locally on 2026-11-27. This report supersedes the **acquisition/inspection limitations** of Phase 02.4; it does not rewrite its review history or grant source rights. No files were downloaded, renamed, overwritten or extracted by this phase. No persistent real Hadith ingestion occurred.

## Outcome and root cause

PASS: `npm.cmd run knowledge -- hadith-inspect` now accepts the legitimate original ZIP plus matching SQLite pair in each language directory. Previously, a single extension filter counted both files as competing originals and required exactly one candidate, causing `HADITH_ORIGINAL_FILE_AMBIGUOUS`.

The new detector separates archives, databases, recognized notice files and metadata. Multiple databases or archives remain ambiguous; unknown files are rejected. One ZIP/database pair must have matching entry filename **and exact decompressed bytes**. ZIP-only inspection works without writing an extracted file; SQLite/content inspection is explicitly unavailable until an extracted database is supplied. A database-only directory remains distinguishable from an archive-verified pair.

## Actual unchanged files

All paths below are relative to `knowledge/datasets/incoming/hadeethenc/`.

| File | Bytes | Independently calculated SHA-256 |
| --- | ---: | --- |
| ar/ar.sqlite.zip | 4,289,165 | `1d5a2b5e89c07903550883af37a29f720e291eb8ca1ab28121bb0e7437fb6c70` |
| ar/ar.sqlite | 21,651,456 | `0eaec8283524c4d2bf9fb8cf1d0c0a77c753d472ac962cb51413a2c3cd8da70a` |
| en/en.sqlite.zip | 2,011,447 | `d428fb67eabbce2fd9ad2dbe8f45d55241ba26441aa06d3d716220ca30bb0a2b` |
| en/en.sqlite | 8,003,584 | `20e794ba8a0549dee3e08f3ab96dcd80b467e681ab165839faee3b30dfd9cabb` |

Both ZIP hashes match the founder's supplied hashes. Arabic contains exactly `ar.sqlite` (DEFLATE, 4,289,049 compressed bytes); English contains exactly `en.sqlite` (DEFLATE, 2,011,331 compressed bytes). Both extracted files match their archive entries byte for byte. No additional notices or metadata files/ZIP entries are present. These checks establish local file consistency, **not independent religious authenticity or a signed official release**.

Official acquisition links were established in Phase 02.4:

- Arabic: https://hadeethenc.com/en/browse/download/ar/sqlite
- English: https://hadeethenc.com/en/browse/download/en/sqlite

Acquisition was performed by the founder; no new acquisition date, publisher identity or independently authenticated release is fabricated.

## Container and database safety

The ZIP reader uses no new dependencies and performs no filesystem extraction. It accepts one regular, flat SQLite entry using stored/DEFLATE encoding. It checks EOCD/central/local header consistency, sizes, CRC-32, full compressed-stream consumption and the SQLite signature. Limits: 32 MiB input and decompressed entry; maximum expansion ratio 200:1. Encryption, ZIP64, descriptors, links, unsafe/absolute/nested paths, extra entries, corrupt data, unsupported formats and excess sizes fail closed. Unknown archive layouts are retained and rejected rather than silently ignored.

Both databases have the SQLite signature, UTF-8 encoding and `integrity_check = ok`. They are opened read-only with extensions disabled, trusted schema OFF, query_only ON and cell-size checks. Provider SQL, triggers, HTML and source instructions are never executed. Text columns are compared against fatal UTF-8 decoding of their SQLite byte representations. Source files are rehashed to detect changes during inspection. Schema objects and definitions are recorded as metadata/hashes, without copying religious text into reports.

**Foreign-key limitation:** the Arabic schema declares `category_hadeeth.hadeeth_id → hadeeths.id`, but `hadeeths.id` has a non-unique index rather than a unique/primary key. SQLite's foreign-key check therefore reports a parent-key mismatch; the tool records `SCHEMA_PARENT_KEY_NOT_UNIQUE`, with `foreignKeyErrors = null`, rather than falsely claiming zero native errors. Explicit joins find zero orphan category or Hadith references, and IDs are actually unique in this snapshot. The English database has a valid parent primary key and zero native foreign-key errors. Neither original schema is changed.

## Actual physical schemas

Both contain `categories`, `hadeeths`, `category_hadeeth` and SQLite's `sqlite_sequence`. There is no publisher, translator, copyright, license or dataset-release metadata table.

- `categories`: `id INTEGER PRIMARY KEY`, `title TEXT`, `num INTEGER NOT NULL DEFAULT 0`, `parent_id INTEGER NOT NULL DEFAULT 0`.
- `category_hadeeth`: `id INTEGER PRIMARY KEY AUTOINCREMENT`, `category_id INTEGER NOT NULL`, `hadeeth_id INTEGER NOT NULL`; declared foreign keys to the two parent tables.
- Arabic `hadeeths`: `id INTEGER` (no primary key), text columns `title`, `title_clean`, `hadeeth`, `hadeeth_clean`, `explanation`, `explanation_clean`, `hints`, `words_meanings`, `grade`, `attribution`, `reference`; integer columns `tarteeb` (default 0), `version` (default 1), `current` (default 0), all three NOT NULL. Non-unique indexes: `id`, `version`, `tarteeb`, `current`.
- English `hadeeths`: `id INTEGER PRIMARY KEY`; text columns `title`, `hadeeth`, `explanation`, `hints`, `hadeeth_ar`, `grade`, `attribution`; integer columns `tarteeb` (default 0), `ar_version` (default 1), both NOT NULL. Index: `tarteeb`.

Arabic has 2,740 rows at revision 1 and 842 at revision 2; all 3,582 have `current = 1`. English references Arabic revision 1 in 1,487 rows and revision 2 in 841 rows. These are **record revisions**, not evidence of an official dataset-wide or translation edition number. The internal paired snapshot identifier is `snapshot-acf8019c9155f33f708936d9`, derived from both SQLite hashes and explicitly not a provider release.

## Actual content coverage

| Field / structure | Arabic | English |
| --- | ---: | ---: |
| Hadith / translation rows | 3,582 | 2,328 |
| Nonempty narration text | 3,582 | 2,328 |
| Nonempty explanations | 3,582 | 2,328 |
| Nonempty benefit fields (`hints`) | 3,578 | 854 |
| Ordered benefits in source JSON arrays | 16,060 | 3,652 |
| Nonempty grade fields | 3,582 | 2,328 |
| Distinct exact grade statements | 50 | 26 |
| Nonempty `attribution` fields | 3,582 | 2,328 |
| Nonempty `reference` bibliography fields | 3,581 | Not supplied |
| Nonempty word-meaning fields | 2,546 | Not supplied |
| Embedded Arabic copies (`hadeeth_ar`) | Not applicable | 2,328 |
| Category labels | 493 | 452 |
| Category assignments | 4,896 | 3,160 |
| Duplicate Hadith identifiers | 0 | 0 |
| Orphan Hadith/category references | 0 | 0 |
| Invalid category parents | 0 | 0 |

There are no dedicated narrator, grading-authority, publisher or translator columns. Their absence is represented as null, not inferred from prose. `attribution` contains source attribution/reference material; it is not automatically treated as publisher credit. `reference` remains exact opaque bibliography text rather than invented collection/book/number fields. The Arabic bibliography has one missing value. Source grades include qualified, mixed and weak statements; the dataset must not be described as uniformly authentic. All 5,910 mapped grading interpretations remain `unspecified` pending documented scholarly handling, with the original exact grade text retained.

## Bilingual alignment and citations

PASS: all 2,328 English provider IDs exist in Arabic. Arabic coverage has 1,254 IDs without an English translation; no translation is generated.

**Two records require review:**

- ID `5457`: source English `hadeeth_ar` differs from current Arabic `hadeeth` despite matching revision.
- ID `65065`: both the referenced Arabic revision and Arabic text differ.

Only 2,326 English rows receive exact Arabic links. Both unresolved English records, including their embedded Arabic copies and revision fields, are preserved unchanged and left unlinked; no text is repaired or discarded. There are three mismatch observations across those two records. This is a failed exact-alignment check for those records, not a failure to detect the issue.

PASS: 39,768 primary/component/Arabic-link citations were prepared and validated in memory against the real pending HadeethEnc candidate source and exact target record versions. Narration, translation, explanation and benefits remain separate citation components. Provider browse links are derived from the existing official browse URL pattern and source IDs; they are not invented traditional collection references or a claim that every URL was fetched. No religious text is copied to the generated inspection report.

## Adapter and governance

`knowledge/core/hadeethenc.ts` now maps the actual two SQLite schemas into the existing Dataset/Hadith architecture. It preserves all provider columns in optional, strictly validated `sourceContent.providerFields`, including raw benefits JSON, bibliography, embedded Arabic, titles, source-supplied clean columns and revision metadata. Benefits are additionally mapped in their exact original order. Source-supplied clean columns are retained as evidence; FALAH does not generate normalized religious text or a search index. Original archives remain the canonical acquisition artifacts.

The adapter and all record/citation validation operate in memory. The inspection command writes **metadata/counts/hashes only** to `knowledge/reports/phase-02.4.1-hadith-inspection.json`; it does not write an ingestion envelope, sign a decision or open a persistent knowledge store. No migration is needed for the optional provider payload. The standard ingestion validator rejects unsafe markup; it is never stripped to force acceptance. A schema-validation failure is reported explicitly and blocks ingestion readiness.

**Actual persistent Hadith imports: 0. Public eligible Hadith: 0. AI eligible Hadith: 0.** All source approval states, reviewer requirements and LOCAL_DEVELOPMENT/public/AI separation remain unchanged. No reviewer identities or approvals were created. Real import idempotency/rollback remain NOT TESTED because import is not authorized; existing synthetic transaction/idempotency/rollback tests remain in the suite.

The existing Quran database was not opened for SQL, migrated, imported or altered. Its size remains 18,235,392 bytes and SHA-256 remains `1588c7e16843b7deada452f824253ae6d6c902accb7140e42c73fb783f388c53`; modification time is also unchanged. Pending Rowwad files/workflow and frontend design remain untouched.

## Permissions and remaining founder actions

Published conditional translation download/republication evidence from [HadeethEnc's official homepage](https://hadeethenc.com/en/home) remains as documented in SOURCE_LICENSES.md and the Phase 02.4 evidence file. It requires unchanged content, publisher/source/version credit, preserved edition information, corrections/updates and appropriate presentation. The acquired artifacts contain no additional license or copyright notice to resolve selected-edition attribution. Source-wide Arabic/explanation/grading coverage and applicable publisher/version/private-database processing conditions remain unresolved. Read-only inspection is not an artifact-bound legal approval.

| Operation | Current decision |
| --- | --- |
| Original acquisition | Actual founder acquisition verified against supplied hashes; conditional published grant observed |
| Read-only structural inspection | Executed under this phase's explicit instruction; no publication or import approval |
| Persistent private storage/import of mapped records | BLOCKED pending applicable source conditions and explicit scoped founder decision |
| Public display / redistribution | BLOCKED pending attribution, permissions and publication/content review |
| Search indexing / retrieval | Unverified; not implemented or authorized |
| Generative AI / external processing / embeddings / training | Unverified; not implemented or authorized |
| Scholarly authenticity / endorsement | BLOCKED; no qualified review performed |

No repeat acquisition or extraction is required. The necessary next action before real import is clarification of the selected Arabic/English SQLite scopes and required publisher/version attribution, using the existing **unsent** `docs/HADEETHENC_PERMISSION_INQUIRY.md` if the founder wishes. Include the four hashes above and explain the proposed private, unchanged database operation. No inquiry was sent automatically. Once real evidence is supplied, a narrowly artifact-bound local decision/import command can be prepared; the Tanzil confirmation must never be reused for Hadith. No honest approval/import command is supplied while those conditions remain unresolved. QuranEnc's existing inquiry is unaffected.

## Validation and acceptance

Final executed results are recorded below after the validation run and in VALIDATION.md. Genuine-source tests are separate from synthetic tests and use hash-only text assertions to avoid corpus excerpts in failures. They verify every provider field, narration, translation, explanation, grade and benefit; they also test actual alignment, citations, approval rejection and untouched originals/Quran. Synthetic archive tests exercise ZIP-only/pair classification, ambiguity, byte/name mismatch, unsafe entries, size/encryption/link rejection, CRC/truncation and corrupt SQLite.

Next recommended work remains selected-source permission/attribution resolution and review of the two alignment discrepancies. No public Hadith module, Phase 03, Tafsir ingestion, deployment, AI integration or external corpus processing occurred. Budget spent: zero.
