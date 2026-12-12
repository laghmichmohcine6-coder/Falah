# Knowledge data schema

Normative machine schemas: knowledge/schemas/registry.schema.json and dataset.schema.json. Strict TypeScript contracts: knowledge/core/types.ts. Database relationships: knowledge/migrations/001_initial.sql and 002_immutable_subtypes.sql. No source text is embedded in frontend code.

The runtime validator implements only the exact JSON Schema vocabulary used by these local schemas: local $defs references, oneOf, type/const/enum, required/properties/additionalProperties, bounded arrays and strings, uniqueness, patterns, HTTPS URI/date formats and number limits. It is not a general-purpose external JSON Schema engine. No remote schema resolution, defaults, coercion or generated/executed code. Unknown fields, duplicate JSON keys, prototype keys and invalid UTF-8 fail closed.

## Shared envelope

Dataset: schemaVersion=1, registered sourceId/datasetVersion, synthetic flag and records. Review state is NOT accepted in this envelope. Every record carries immutable stable ID/version, source/version, ar/en language, exact-content checksum, topic IDs and citations. Source authority, review status, trust/provenance, import ID and risk flags are attached by trusted local infrastructure. Record identity and record version are separate from provider dataset version. Active source version and exact artifact hash must match.

| Kind        | Structured payload                                                                                                                                                                                   |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| surah       | Stable ID, number, exact Arabic name, sourced transliteration/English name or null, ayah count, numbering convention                                                                                 |
| ayah        | Numbered surah/ayah, exact Arabic text, script/orthography, numbering convention, checksum                                                                                                           |
| translation | Linked ayah ID AND version, distinct translated text/language, translator, edition and license                                                                                                       |
| hadith      | Collection/book/chapter, source number, separately sourced alternative references, Arabic/English fields, nullable narrator, edition, multiple separate grades with authority/source/reference/notes |
| tafsir      | Exact start/end ayah IDs AND versions, work/author/publisher/edition/language, original excerpt, page/section, license and separate editorial notes                                                  |
| education   | Title, category, audience, difficulty, summary/main content, objectives, pinned source citations, related Quran/hadith/content, author, revision history; imported reviewer/date must be null        |

Audiences: non-muslim, new-muslim, beginning, returning, general. Difficulty: introductory/intermediate/advanced. Source/script/edition facts may not be filled from AI memory. Unknown hadith narrator/translation remains null; no missing grade is automatically inferred. Multiple gradings are preserved as distinct rows and never combined into an unqualified authenticity claim.

## Exactness and references

Ayah checksum = SHA-256 of the exact Arabic string's UTF-8 bytes; translation checksum = exact translated text; tafsir/education checksum = exact excerpt/mainContent. Surah checksum uses deterministic JSON of its three name fields; hadith checksum uses deterministic JSON of its separately named Arabic/English text fields, preserving null. Full record payload has another SHA-256, covering metadata/citations too. Raw file checksum preserves original serialization, comments, notices and line endings. These hashes establish technical consistency, not religious authenticity or publisher identity by themselves.

Quran profiles require explicit source-supported metadata, script and numbering ID, per-surah counts, coverage designation and evidence. Selected surahs are ordered and can form a partial profile; complete profiles must cover 114 sequential surahs. The explicitly named kufi-6236 complete profile additionally requires 6,236 ayahs. No real source's counts or per-surah mapping was verified in this phase. The pipe parser removes only serialization separators (including an optional file BOM and CRLF terminators); it never trims, repairs, normalizes or generates ayah text. Raw bytes retain those separators too.

Translation and tafsir links must resolve to ayah records, not to another translation. Tafsir endpoints must use compatible numbering/script and ascending source order. Citations pin exact source/version/kind/locator and optionally an exact excerpt. Education related-Quran/hadith references require their corresponding citations. Revision metadata is source data; the actual approval/correction trail comes from immutable review events, not an imported claimed reviewer.

Duplicate identities and source-specific natural locators are rejected. Repeated text at different legitimate locators is preserved, never content-deduplicated: repeated wording may be intentional. Cross-version changes require a new immutable version; no UPDATE or silent merge.

## Bilingual taxonomy

knowledge/registry/topics.json defines 22 stable language-independent navigation IDs with English/Arabic labels, descriptions, parents, related IDs and aliases. Parent cycles, unknown IDs and duplicates fail. These are editorial navigation categories, not religious rulings. Real topical indexing requires reviewed assignments; the production store has no content/topic assignments.

## Phase 02.1 translation notes

`Translation.footnotes?: string` preserves the exact upstream note field, including markers and whitespace, independently of translatedText and canonical Arabic. Absence differs from an explicitly supplied empty string. Migration `003_translation_notes.sql` stores it under the same record/version with immutable update/delete triggers. Full payload checksums cover notes; canonical translation text checksum and primary exact-excerpt citation continue to identify translatedText. No actual QuranEnc mapping is claimed until its real export schema is inspected.

## Phase 02.2 verified provider mapping and original dependencies

Actual Rowwad SQLite: one `translations` table, integer primary key `id`, integer `sura`/`aya`, text `translation`/`footnotes`; no declared secondary indexes or metadata tables. 6,236 rows map independently to 6,236 Tanzil ayahs. `Translation.sourceReference` optionally preserves provider key/record ID/surah/ayah and original DB/API-list SHA-256. The strict schema and full immutable payload hash protect these fields; primary citation locators expose provider references. Validation checks they agree with the linked Arabic ayah and registered original dependencies. Existing typed translations and immutable notes tables are reused.

`Artifact.upstreamFiles?` pins bounded simple filenames, SHA-256 and byte lengths for original provider files supporting a derived input. Import verifies every dependency and archives original `.xml`/`.sqlite`/`.json`/`.txt` bytes without executing them. `ImportReport.upstreamArtifacts?` records original name, content-addressed raw location, hash and size; verify-store checks these archives too. Existing artifact formats and migrations are preserved. Real data is validated but not persistently imported pending genuine gates; prepared counts are not database counts.

## Phase 02.3 private classification and custody

Migration 004 adds `local_development_decisions`, `import_local_decisions` and `import_notices` with immutable triggers; the existing `store_meta.mode` becomes immutable. Local import reports carry `classification=LOCAL_DEVELOPMENT` and a separate decision ID. Exact record payloads and canonical/footnote models are unchanged. These decisions document limited founder custody, not professional reviews or publication approval. All private imported records remain DRAFT and cannot be promoted in place.

## Phase 02.4 source-independent Hadith contract

Enriched `Hadith.sourceContent` preserves original provider ID/namespace/URL, locale-specific content, nullable translator/publisher/attribution, exact explanation, ordered benefits, original category IDs, related provider references and an optional pinned Arabic-record link. Current enriched ar/en records are separate: Arabic text is not a translation field, and English is not substituted for Arabic. Unknown original collection/book/number/edition and grading authority/reference are null. Legacy record payloads/checksums remain compatible.

Optional documented grading language/classification/reference supplement the exact original grade; there is no inferred grade. Unknown/custom/differing grades are preserved and fail future evidence eligibility until appropriate resolution. Component citations distinguish narration, translation, explanation and ordinal benefit. Original category definitions have language, parent, exact title, source/version/URL; references/cycles/duplicates are validated. `Dataset.hadithCategories` and immutable category/link tables supplement existing records; explanation/benefit fields remain protected by full immutable payload hashes. Migration 005 preserves legacy Hadith rows and was not applied to the existing Quran store. This is an internal FALAH contract; actual HadeethEnc export schema remains NOT TESTED.

## Phase 02.4.1 — actual HadeethEnc verification

The actual Arabic and English HadeethEnc schemas differ and are mapped by hadeethenc.ts. Optional Hadith sourceContent.providerFields retains every provider column unchanged under a closed schema (including source bibliography, embedded Arabic, raw JSON benefits and revision data). The existing JSON payload/checksum/immutable-import architecture stores this without a new migration. Unknown original collection/number/narrator/authority/publisher/edition remain null. Per-record revisions are distinct from the internal paired snapshot ID and from an unknown official dataset release. Both alignment discrepancies remain unlinked. See [Phase 02.4.1 verification report](PHASE_02_4_1_HADITH_DATASET_VERIFICATION_REPORT.md) for complete physical tables, columns and counts.
