# Offline ingestion and acquisition

Use the tested Node 24.22.1 runtime. No npm package installation, credentials, network download, paid service or database host is required by the CLI. Commands below run from D:\MOHCINE LAGHMICH\Falah.

```powershell
node --version
npm.cmd run knowledge -- validate-registry
npm.cmd run knowledge -- init
npm.cmd run knowledge -- status
npm.cmd run knowledge -- verify-store
```

## Mandatory pipeline

Identify the official source → establish exact permissions → register selected source/edition and genuine evidence → acquire authorized files → pin raw SHA-256, byte length, format, version, official origin, full notices and source-specific profile → explicitly review/advance source → validate/decode/parse → detect duplicates/verify references/counts/checksums → archive original bytes → transactionally persist immutable records and authoritative report → retain DRAFT status → obtain every review/publication approval → export only eligible versions.

The implementation archives authorized hash-matching bytes before parsing, so a failed parse may leave a quarantined blob. A raw archive is not approval. The pipe adapter is tested with synthetic numbered-text fixtures only; compatibility with an acquired official distribution remains unverified. Every accepted input is a bounded local .json or .txt file under knowledge/datasets/incoming. No arbitrary URLs, archives, JavaScript, SQL, executable XML or embedded commands are accepted. JSON envelope format is falah-json-v1; Tanzil numbered plain-text format is tanzil-pipe-v1. Maximum input is 32 MiB, 25,000 records, bounded text and nesting. Symlinks/junctions, traversal, duplicate JSON keys, unsafe HTML/URI payloads and corruption are rejected. Source/record decisions cannot come from the imported envelope.

## Phase 02.2 acquired originals — do not redownload

All four founder-supplied originals exist and match the reported SHA-256 values. Use [the current verification/approval/import instructions](PHASE_02_2_QURAN_INTEGRATION_REPORT.md#exact-remaining-founder-actions). Old acquisition failures are preserved in earlier phase reports as history, not current missing-file instructions. The actual XML is independently parsed by a bounded literal extractor; no DTD/entity/external resolution is allowed. The existing Node preflight was rerun directly because PowerShell script execution is disabled in the agent shell; no policy was weakened.

`quran-check` performs technical checks without a persistent DB. `quran-prepare` has created the immutable existing-format translation envelope and registry proposal. Neither approves a source or inserts knowledge records. The actual-schema Rowwad adapter preserves original IDs/text/footnotes and all original file dependencies. Current approval status and exact commands are in the linked report.

Select a new store generation after changing the reviewed source/reviewer/evidence configuration; retain the prior store as historical evidence:

```powershell
$env:FALAH_KNOWLEDGE_STORE = 'reviewed-corpus-01'
npm.cmd run knowledge -- init
```

## Explicit source and content decisions

Actual reviewer roles/qualifications and exact-scoped evidence must first be registered in a new reviewed store generation. The register is currently empty: placeholder actor/evidence IDs in these examples will correctly be rejected. Do not fabricate entries to make a command pass.

```powershell
# Replace placeholders only with genuinely assigned, evidenced IDs.
npm.cmd run knowledge -- source-review tanzil-quran license REVIEWER_ID EVIDENCE_ID "Recorded selected-file permission and notice review"
npm.cmd run knowledge -- source-state tanzil-quran LICENSE_VERIFIED REVIEWER_ID "Explicit decision for the selected artifact"
npm.cmd run knowledge -- source-state tanzil-quran CONTENT_REVIEW_PENDING REVIEWER_ID "Begin source and technical verification"
# source and technical review decisions are independently required next.
npm.cmd run knowledge -- source-review tanzil-quran source REVIEWER_ID EVIDENCE_ID "Recorded provenance and selected edition review"
npm.cmd run knowledge -- source-review tanzil-quran technical REVIEWER_ID EVIDENCE_ID "Recorded checksum, options and numbering review"
npm.cmd run knowledge -- source-state tanzil-quran APPROVED_FOR_INGESTION REVIEWER_ID "Explicit local ingestion approval"
npm.cmd run knowledge -- import quran-uthmani.txt tanzil-quran 1.1
```

These are manual future steps, not a claim they ran successfully. No approval is implied by init, parsing or a successful import. Each imported record stays DRAFT. Continue through the separate workflow in CONTENT_REVIEW_WORKFLOW.md. A decision's evidence must match source, selected artifact hash, gate, and (for a record review) full record hash.

## Reports, retry and portability

Successful imports have deterministic IDs/reports from source + version + raw hash, subtype counts, coverage, performed checks and canonical/record integrity. Same-version same-bytes reimport returns alreadyImported=true without extra rows or approval changes. Changed bytes under an existing selected version are rejected. Invalid data causes an explicit error code and no partial DB import. Failure reports contain no raw religious text or user questions.

```powershell
npm.cmd run knowledge -- verify-store
npm.cmd run knowledge -- export publication
npm.cmd run knowledge -- export retrieval
```

Exports stay under knowledge/exports, never public/. Current successful exports are empty. Future nonempty exports re-evaluate current source/review/dependency/permission gates and include exact notices. Retrieval additionally requires explicit retrieval and AI rights for sources and dependent references. No search or AI inference is implemented. Internal processed files carry internal-review-only/publicationEligible=false and must never be treated as public output.

Post-commit metadata-write failure is reported IMPORT_COMMITTED_EXPORT_PENDING. Repeating the unchanged authorized import regenerates derived files from the database. A crash between raw archival and DB commit can leave an unused quarantined blob; never infer publication from filesystem presence. Keep backups before source/configuration generations or schema migration changes.

## Phase 02.1 official acquisition and preflight

The [Phase 02.1 acquisition report](PHASE_02_1_ACQUISITION_REPORT.md#founder-acquisition-steps-run-outside-the-restricted-agent-network) contains exact official URLs, required numbered Uthmani options, filenames, destinations and commands. `scripts/knowledge/check-tanzil.ps1` invokes `npm.cmd run knowledge -- tanzil-check quran-uthmani.txt tanzil-profile.local.json` without opening SQLite or advancing approvals. This is not ingestion. Source text remains untouched; local hashes are not authenticity proof. Original metadata XML remains preserved beside its derived local profile. Notice-marker and diacritic checks are diagnostics, not proof that a distribution is authentic or a full notice is complete.

`scripts/knowledge/acquire-quranenc.ps1` is an unexecuted founder-only official acquisition helper, not a build hook. It derives the uncompressed SQLite URL and current version from official metadata rather than guessing. The existing importer does not yet parse upstream QuranEnc SQLite: actual table/footnote layout must first be acquired and verified. Translation records now optionally carry exact `footnotes`, persisted separately via additive migration 003 and protected by immutable triggers/full-record hashes. Do not strip footnote symbols or merge notes into Arabic canonical text.

After genuine selected-artifact approvals, Arabic import remains `npm.cmd run knowledge -- import quran-uthmani.txt tanzil-quran 1.1`. It is blocked at present. No fictitious reviewer or automatic legal/scholarly approval is supplied by acquisition tools.

## Phase 02.2 upstream artifact verification

`Artifact.upstreamFiles` pins actual original source files for derived inputs; every dependency hash/size is checked before import and each original is archived unchanged. Only the reviewed derived JSON is parsed as data; SQLite/XML bytes are never executed by the importer. `verify-store` additionally checks archived upstream hashes. The prepared English envelope SHA-256 is `b8900686b73f338f1b564bd52f5b592aba47a3797377e2d7da676fdd2d3abdc6`; this is a FALAH envelope hash, not an official provider hash. Unknown Rowwad publisher and missing genuine decisions currently block ingestion. The exact two import commands and real reviewer workflow are in PHASE_02_2_QURAN_INTEGRATION_REPORT.md; no invented actors or review shortcuts are supplied.

## Phase 02.3 — explicit private development command

No repeat acquisition is needed. `npm.cmd run knowledge -- local-plan tanzil-quran` describes the assessed source/operation without creating a decision or DB. The actual founder may explicitly authorize the scoped action with `npm.cmd run knowledge -- local-import tanzil-quran --confirm-tanzil-private-development`. An assistant must first receive that specific confirmation; the general phase request does not auto-sign it. Existing source/reviewer approvals remain unchanged.

The command reuses the standard validated importer in an isolated, immutable local-development store, with a separate owner decision, exact original notices, source attribution and pinned dependencies. It never materializes a public export or promotes source/record state. `npm.cmd run knowledge -- local-status` reports actual private counts. After authorization, `npm.cmd run knowledge -- local-verify` checks exact records, repeat import and a late rollback using an in-memory development store. Rowwad is rejected independently until its own conditions are resolved. Production `import` still requires every existing source approval. See LOCAL_DEVELOPMENT_POLICY.md; no fake reviewers or repeated acquisition are required for private development.

## Phase 02.4 Hadith staging

No original Hadith files were acquired: both officially linked SQLite downloads returned HTTP 429; no mirrors/retries/guessed API routes. Exact minimal founder instructions are in PHASE_02_4_HADITH_KNOWLEDGE_REPORT.md. `npm.cmd run knowledge -- hadith-inspect` inspects one original per `incoming/hadeethenc/ar/` and `en/`, preserving provider filenames and bytes. It reads metadata only, rejects ambiguous/unsafe/oversized inputs and uses SQLite read-only/extension-disabled/trusted-schema-off settings. ZIP is not extracted. No source identity/count/version/adapter approval is implied.

The source-independent internal envelope validator and standard importer support separated content, source categories, grading metadata, component citations, quarantine flags and exact text. No HadeethEnc adapter is declared ready until the actual files/schema are inspected. Real local ingestion still requires applicable permissions/notices, exact artifact/version validation and genuine scoped founder confirmation; the current Tanzil-only authorization does not authorize Hadith. Synthetic imports exercise the existing isolated architecture independently. Existing Quran data was not opened or migrated.

## Phase 02.4.1 — actual HadeethEnc verification

Run npm.cmd run knowledge -- hadith-inspect against the already supplied ar.sqlite.zip + ar.sqlite and en.sqlite.zip + en.sqlite pairs. Do not download/extract again. ZIPs are bounded/CRC-checked in memory; exact entry/database bytes must match. Notices and metadata are classified separately, while multiple databases/archives and unexpected files still fail closed. ZIP-only directories return archive verification with SQLite/content inspection unavailable. The command produces metadata/counts only in knowledge/reports/phase-02.4.1-hadith-inspection.json, prepares record/citation mappings in memory and never imports or signs a decision. Source-use clearance and explicit scoped founder authorization remain necessary for persistent import. See [Phase 02.4.1 verification report](PHASE_02_4_1_HADITH_DATASET_VERIFICATION_REPORT.md).
