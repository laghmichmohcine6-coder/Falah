# Citation standard

Types: knowledge/core/types.ts. Validation: records.ts validateCitation and validateRecordLinks. A source registry ID alone is not a passage citation. Each citation pins a source ID, dataset version, target record ID/version, explicit record kind, locator and optional exactExcerpt. It must resolve to a real registered source and existing immutable target record in the store or same validated staged transaction. Fabricated IDs, cross-version references, mismatched kinds/locators and nonmatching excerpts are rejected.

| Type        | Required locator                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| Surah       | surahNumber, numbering                                                                                 |
| Quran ayah  | surahNumber, ayahNumber, numbering, script                                                             |
| Translation | linked ayah ID, translator, edition, language                                                          |
| Hadith      | collection, book, source-specific number, edition; attributed gradings remain distinct linked metadata |
| Tafsir      | workTitle, author, edition, pageReference, start/end ayah IDs                                          |
| Education   | title, author, content version; provider institution/official URL comes from its source dossier        |

Every knowledge record needs a primary source citation to itself. Supporting citations remain separate and version-pinned. The locator must exactly match the stored target fields: a valid-looking number is insufficient. Supplied excerpts must match exact text in a single source field; Quran text cannot be replaced with normalized discovery text. Canonical Arabic, translated meanings, tafsir and editorial explanation are distinct kinds and cannot masquerade as each other.

`citationView` validates first and returns a plain-string DTO suitable for the existing React SourceReference design language: source titles, official URL, kind, locator, versions, excerpt and source state. It creates no HTML, fake scholarly verification badge or public route. The existing assistant preview remains unchanged. Citation validity establishes referential integrity, not source authenticity or publication eligibility: those require independent current review/permission gates.

Unknown narrator/grade/edition information is not inferred. If a required locator is missing, reject or retain the source as pending outside publication; do not invent a reference. Version withdrawals invalidate dependent eligibility dynamically. Full source notices and attribution remain required in any eventual publication export.
