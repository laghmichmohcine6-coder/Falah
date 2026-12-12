# Local knowledge architecture · Phase 02

The frontend remains React/TypeScript/Vite/Tailwind with the Celestial Blue design system. The knowledge toolchain is a separate local Node.js CLI, not an HTTP backend. No accounts, data collection, search service, model, embeddings or cloud service is introduced. Formal founder visual approval and manual accessibility review are not claimed.

## Database decision

Actual runtime compatibility: Node 24.22.1 `node:sqlite` DatabaseSync and SQLite 3.53.4 successfully exercised. No package or installation script was added. Use the tested Node 24 runtime for the knowledge CLI; the prior frontend Node requirement does not prove this CLI works on every older Node release. The SQLite file is `.local/knowledge/falah.sqlite`, excluded from source distribution. `FALAH_KNOWLEDGE_STORE` selects an alternate safe alphanumeric/hyphen store generation. Foreign keys, STRICT tables, full synchronous writes, a busy timeout, WAL and disabled extension loading are configured. Only repository-owned migrations execute as SQL; dataset SQL is never executed.

## Structure

```text
knowledge/core/             strict types, schema checks, permissions, citations, ingestion, review
knowledge/registry/         source dossiers, evidence observations, topics, reviewer register
knowledge/schemas/          strict registry and six-record dataset JSON Schemas
knowledge/migrations/       checksummed local SQL migrations and immutability triggers
knowledge/datasets/incoming/ founder-supplied authorized files only
knowledge/datasets/raw/     exact content-addressed source bytes; never overwritten
knowledge/datasets/processed/ internal-review-only materializations
knowledge/fixtures/         fixture policy; builders live in tests/knowledge-fixtures.ts
knowledge/manifests/        deterministic per-import integrity/count metadata
knowledge/reports/          validation, import and failure reports (no user questions)
knowledge/exports/          gated local publication/retrieval export files, not public routes
scripts/knowledge/cli.ts    offline command line
tests/knowledge.spec.ts     isolated native Node/SQLite tests
```

## Relationships and trust boundary

Sources and source revisions identify a selected edition/artifact and permissions. Imports bind exact raw checksum, version and report. Immutable `(record ID, record version)` rows retain the complete validated payload and its SHA-256; typed child tables keep Quran, translation, hadith/gradings, tafsir and education separate. Citations reference exact target record versions through deferred foreign keys. Topics are navigation metadata. Source/record review histories are distinct from canonical content. A separate search_text table is reserved for permissioned derived representations; no search index or search engine is populated.

The trusted boundary is the local registry/reviewer/evidence configuration and repository-owned code. Dataset files cannot add reviewers, rights or review states. The production reviewer list is empty. No record is approved merely because a provider is reputable. Local users with arbitrary filesystem/SQLite editing rights remain trusted operators: this is not an authenticated multi-user service or tamper-proof remote approval system. Do not expose the CLI as an unauthenticated server.

## Immutability, recovery and migration

Schema migrations are ordered and SHA-256 checked on reopen. Applied migrations must not be edited: add a migration. Import records, typed canonical rows, citations, topics on records and import provenance reject SQL update/delete through triggers. Withdraw old versions through review events; corrections create new immutable versions. Review/source revision histories are append-only.

All database writes for an import commit together with its authoritative report. Raw bytes are archived first; a failed parse/transaction can leave an authorized raw blob quarantined without an import row. Post-commit filesystem materialization is not a cross-filesystem transaction: CLI reports IMPORT_COMMITTED_EXPORT_PENDING if those writes fail. Retry the identical import to rematerialize; do not claim the DB rolled back. `materializeImport` reconstructs processed output from the committed rows. A failed transaction rolls back all records, child rows, citations and import metadata.

The input registry hash and review context are pinned per store generation. Changed source/evidence/reviewer/topic configuration is rejected on reopening that generation rather than silently reusing approvals. Stage changed dossiers in a separately named fresh store, retain the prior generation as historical evidence, replay authorized raw artifacts, and explicitly re-review; do not delete old evidence or copy approval flags. This deliberately conservative generation workflow needs an audited, incremental registry migration tool before large ongoing corpus operations. One active dataset version per source can be approved at a time; old records remain immutable but become ineligible when the active source version changes.

The SQLite DB is rebuildable from the checked-in schemas/registry plus separately retained authorized raw data and genuine review decisions. Keep a closed, consistent SQLite backup (including committed WAL via an appropriate SQLite backup/checkpoint procedure), registry snapshots and raw artifacts together. Migration to another local database can use the portable JSON records and SQL relationships; do not distribute source content without its own rights.

## Frontend isolation

No src/ file imports knowledge code, data or Node SQLite. Tailwind source detection is restricted to src/ with its source() import option, so backend/registry/dataset strings cannot generate frontend CSS utilities. The only frontend source edit is that import directive; layout/type/color declarations and components are unchanged. Vite explicitly denies knowledge/** and .local/** while retaining its original .env, certificate/private-key and Git deny patterns. Production build checks verify no knowledge/dataset/SQLite artifacts in dist. The browser test screenshot destination is configurable so Phase 02 regression captures do not overwrite Phase 01.3 evidence.

## Phase 02.2 acquisition-to-existing-pipeline bridge

`quran-check` validates pinned actual originals without opening a persistent knowledge database; `quran-prepare` additionally creates an immutable derived translation envelope, notices, manifests and a review proposal in the existing registry format. `FALAH_KNOWLEDGE_REGISTRY_GENERATION` selects `.local/knowledge/registry-generations/<safe-name>/`; `FALAH_KNOWLEDGE_STORE` independently selects the matching SQLite generation. No default/base source/store state is replaced. Assign real reviewers/evidence and resolve source metadata BEFORE initializing a reviewed generation; configuration hash pinning still applies.

The actual provider DB is opened read-only with extension loading disabled, trusted schema OFF and query_only ON; no provider SQL executes. Unknown layout/identity/version/count/encoding/reference/marker changes fail closed. Prepared records/citations are checked in memory; no fake reviewer is used to ingest real data in a temporary fixture store. Approved future imports reuse existing transaction/idempotency/rollback logic, adding exact upstream-file verification/archival and source-reference payloads. No migration file was changed. Full original datasets and derived envelopes are excluded from formatting/source distribution and denied by Vite; future source display needs review and appropriate Quran font testing, not the generic UI Arabic font alone.

## Phase 02.3 — isolated private development

`KnowledgeStore` now also supports immutable `local-development` classification using the SAME migrations/record/citation/import implementation. `local-plan` is read-only; `local-import tanzil-quran --confirm-tanzil-private-development` requires the actual founder's scoped decision; `local-status`/`local-verify` inspect the private store. The real-source policy currently permits only the exact unchanged Tanzil 1.1 artifact plus its pinned original metadata/notices. Owned synthetic fixtures remain usable independently of corpus approval.

Private data lives under `.local/knowledge/local-development/tanzil-1-1/`, is always DRAFT, and has no public/AI export or in-place promotion path. Source approval/reviewer history and the default production generation remain unchanged. Migration 004 separately retains immutable owner decisions and original notice/attribution custody; it does not invent professional review. Every legitimate later production ingestion still uses the existing genuine approval gates. [Scoped policy](LOCAL_DEVELOPMENT_POLICY.md), [current report](PHASE_02_3_GOVERNANCE_RESOLUTION_REPORT.md).

## Phase 02.4 Hadith foundation

Hadith extensions reuse the existing immutable records, source registry, local classification, citation and transactional ingestion architecture. No second corpus service or HTTP API. Source-specific parsers implement the `HadithSourceAdapter` contract only after actual original schema inspection; no HadeethEnc implementation is verified yet. The generic original-file inspector is metadata-only and cannot invent content mappings.

Migration 005 allows unknown Hadith references/authorities and adds original category relationships while preserving legacy payloads/rows and immutability. It is lazy per opened store; the existing Quran store was deliberately never opened by the new store constructor, so its bytes/schema/history remain untouched. Current backend language validation prioritizes ar/en and is independent of the website's locale selector. Later data-language schema expansion does not require a UI-language change. Direct public/AI Hadith evidence gates reject unresolved/weak/disputed classifications in addition to every existing rights/review requirement. No real indexing or inference is implemented.

## Phase 02.4.1 — actual HadeethEnc verification

hadith-zip.ts safely verifies a single regular SQLite ZIP entry without filesystem extraction. hadith-inspection.ts distinguishes archive/database/notice/metadata roles; hadeethenc.ts opens the actual provider schemas read-only and maps all exact fields into the existing bilingual Hadith model. No parallel store, new migration, public API or frontend corpus dependency was added. The Arabic source has a non-unique FK parent key: native checking is explicitly reported as unavailable for that relation, with independent orphan/duplicate checks retained. No source schema is repaired. No existing Quran store is opened/migrated. See [Phase 02.4.1 verification report](PHASE_02_4_1_HADITH_DATASET_VERIFICATION_REPORT.md).
