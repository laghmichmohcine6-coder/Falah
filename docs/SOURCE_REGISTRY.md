# Source registry

Machine-readable initial dossiers: knowledge/registry/sources.json. Evidence observations: evidence.json and evidence/research-2026-11-26.json. Reviewer register: reviewers.json (empty). These observations are paraphrased research notes, not byte-for-byte archived official pages, legal opinions, permission letters or scholarly approvals. Unknown fields remain null/UNKNOWN. Links in datasetLocation may identify candidate acquisition documentation; only an approved artifact's officialUrl identifies an exact accepted distribution.

| ID                      | Candidate                                              | Category    | State           | Evidence                                                                          |
| ----------------------- | ------------------------------------------------------ | ----------- | --------------- | --------------------------------------------------------------------------------- |
| `tanzil-quran`          | Tanzil Quran Text                                      | quran       | LICENSE_PENDING | [Official evidence](https://tanzil.net/docs/Text_License)                         |
| `quran-foundation`      | Quran Foundation Content APIs                          | quran       | LICENSE_PENDING | [Official evidence](https://api-docs.quran.foundation/legal/developer-terms/)     |
| `quranenc-translations` | QuranEnc translations of meanings                      | translation | LICENSE_PENDING | [Official evidence](https://quranenc.com/en/home/api)                             |
| `king-fahd-complex`     | King Fahd Glorious Quran Printing Complex publications | quran       | LICENSE_PENDING | [Official evidence](https://qurancomplex.gov.sa/)                                 |
| `sunnah-com`            | Sunnah.com hadith API                                  | hadith      | LICENSE_PENDING | [Official evidence](https://sunnah.com/developers)                                |
| `dorar-hadith`          | Dorar hadith encyclopedia                              | hadith      | LICENSE_PENDING | [Official evidence](https://dorar.net/)                                           |
| `dorar-education`       | Dorar educational encyclopedias                        | education   | LICENSE_PENDING | [Official evidence](https://dorar.net/)                                           |
| `ksu-ibn-kathir`        | Tafsir Ibn Kathir                                      | tafsir      | LICENSE_PENDING | [Official evidence](https://quran.ksu.edu.sa/tafseer/ibn-katheer/sura1-aya1.html) |
| `ksu-al-tabari`         | Tafsir al-Tabari                                       | tafsir      | LICENSE_PENDING | [Official evidence](https://quran.ksu.edu.sa/tafseer/tabary/sura1-aya1.html)      |
| `ksu-al-sadi`           | Tafsir al-Sa’di                                        | tafsir      | LICENSE_PENDING | [Official evidence](https://quran.ksu.edu.sa/tafseer/saadi/sura1-aya1.html)       |
| `islamhouse-education`  | IslamHouse educational materials                       | education   | LICENSE_PENDING | [Official evidence](https://islamhouse.com/en/)                                   |

All eleven base entries are LICENSE_PENDING. Four actual originals have been acquired and technically verified in Phase 02.2; the existing-format review proposal pins their artifacts separately from the preserved base registry. No source has advanced automatically. Each source supports bilingual title, institution/author/publisher/edition, languages/category, official/candidate location, license ID/URL/attribution, independent storage/redistribution/modification/normalization/retrieval/AI/training permissions, date/version, provenance/evidence, limitations, artifact checksums and separate review decisions.

Stable source states: CANDIDATE → LICENSE_PENDING → LICENSE_VERIFIED → CONTENT_REVIEW_PENDING → APPROVED_FOR_INGESTION → APPROVED_FOR_PUBLICATION. REJECTED/SUSPENDED are explicit decisions; reconsideration restarts at LICENSE_PENDING and clears prior source decisions. Legal, source and technical gates are mandatory for ingestion; scholarly, editorial and publication decisions plus redistribution rights are required for source publication. Every decision binds an exact selected artifact SHA-256 and an assigned reviewer role. Content has a separate mandatory workflow.

The source JSON is the initial dossier; SQLite sources/source_revisions store explicit local decisions thereafter. Opening the CLI does not approve anything. Export a store snapshot with its registry generation when handing work to another maintainer. Changing a source edition or review context requires the generation workflow in KNOWLEDGE_ARCHITECTURE.md. No candidate is a claimed partner or scholarly endorser.

## Phase 02.1 acquisition observations

See [acquisition report](PHASE_02_1_ACQUISITION_REPORT.md) and `knowledge/registry/evidence/acquisition-2026-11-26.json`. Tanzil copying terms, QuranEnc general republication terms and HadeethEnc conditional translation terms were inspected on official pages. Eight use categories and six independent PENDING approval records are recorded separately from the artifact-bound authoritative workflow. No reviewer or artifact was invented; eleven authoritative dossiers remain LICENSE_PENDING. HadeethEnc is an additional research candidate, not an ingested/approved source. Actual corpus counts remain zero.

## Phase 02.2 current acquired-artifact checkpoint

Four founder-acquired originals exist and match their reported hashes. Arabic 114/6236 and Rowwad 6236/6236 alignment are technically verified. [Full report and commands](PHASE_02_2_QURAN_INTEGRATION_REPORT.md). Base source dossiers/default SQLite remain unchanged and LICENSE_PENDING. A review proposal using the SAME registry format is prepared under `.local/knowledge/registry-generations/quran-02-2/`, with selected artifacts, original dependencies and artifact-bound factual evidence; it has no reviewers/decisions and cannot ingest. `FALAH_KNOWLEDGE_REGISTRY_GENERATION` selects a safe local reviewed generation explicitly. Publisher/print-edition metadata absent from acquired Rowwad files is not invented. Eight permission-use observations and exact unassigned approval requirements are in `knowledge/registry/evidence/phase-02.2-permission-observations.json` and `knowledge/manifests/phase-02.2-approval-requirements.json`.

## Phase 02.3 owner decisions versus reviews

Private local-development decisions are stored separately from source/record review history and reviewer qualifications. No source state advances and no founder professional role is invented. The exact Tanzil artifact is eligible for a scoped private decision under its retained terms; Rowwad remains independently blocked by its unresolved conditions. Base/staged review registers remain intact. LOCAL_DEVELOPMENT_POLICY.md maps four conceptual eligibility levels to existing classification/workflows; it adds no redundant source-state machine.

## Phase 02.4 Hadith candidate

`knowledge/registry/candidates/hadeethenc.json` is an unapproved dossier in the existing Source format, not an automatically merged approved source. Official links/conditional terms/access evidence are in `evidence/phase-02.4-hadeethenc-research.json`. Both linked ar/en SQLite downloads returned 429; no artifacts, selected version, publisher, translator, grading authority or founder decisions are invented. Base registry and existing Quran custody configuration remain unchanged. [Current Hadith report](PHASE_02_4_HADITH_KNOWLEDGE_REPORT.md).

## Phase 02.4.1 — actual HadeethEnc verification

The actual founder-acquired Arabic/English ZIPs and SQLite files are now technically inspected and hash-pinned. The HadeethEnc candidate remains LICENSE_PENDING; no reviewer, source approval or rights decision was added. Dataset-wide version/publisher information is not supplied by the files. See [Phase 02.4.1 verification report](PHASE_02_4_1_HADITH_DATASET_VERIFICATION_REPORT.md).
