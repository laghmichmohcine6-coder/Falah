# Local knowledge development · Phase 02.3

This revision separates private technical custody from reviewed knowledge. It does not alter earlier review history or reduce production publication/AI requirements.

| Conceptual eligibility | Existing architecture mapping                                                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| LOCAL_DEVELOPMENT      | Dedicated `local-development` SQLite classification; exact private copies and technical checks only; all records remain DRAFT                                |
| VERIFIED_KNOWLEDGE     | Existing source, permission, technical, scholarly and editorial evidence/review requirements; a successful import alone does not establish this level        |
| PUBLIC_KNOWLEDGE       | Existing explicit source/record publication workflow and dependency/permission checks                                                                        |
| AI_KNOWLEDGE           | Existing public eligibility plus separately established rights for the intended retrieval/AI operation; external processing/training require their own scope |

These are eligibility boundaries, not four new record states. The existing source and record review state machines remain. A development database cannot be promoted in place: its persisted classification is immutable, its public/AI exports and review promotion functions reject it, and reopening it as production fails. Any later reviewed corpus requires the normal production generation and genuine approvals.

## Founder responsibility

The actual founder may attest acquisition, file custody, technical validation, source documentation and a private development decision. This records the role `project-founder`, with no professional qualifications claimed. It does not add the founder to the scholarly/legal reviewer register, invent independent review, certify religious authenticity or sign any decision automatically. Local operator access remains trusted; this is not an authenticated multi-user approval service.

## Scoped Tanzil decision

Evidence: [official text license](https://tanzil.net/docs/Text_License), [official metadata](https://tanzil.net/docs/Quran_Metadata), the unchanged acquired text's full notice and the XML's original copyright/`cc-by` declaration. The published verbatim-copy grant supports the proposed unchanged private SQLite copy and structural checks, provided attribution/link/full notices and original files are retained. The exact metadata license version is not invented. This assessment is permission evidence, not a lawyer's opinion or religious authenticity certification.

The only real source currently eligible for the scoped decision is Tanzil Uthmani 1.1, SHA-256 `7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326`, with its already verified metadata hash and complete original notice. Runtime import still validates the pinned bytes, schemas, citations and counts using the existing importer.

**Decision requested:** authorize private verbatim Tanzil storage under `.local/knowledge/local-development/tanzil-1-1/`, custody of the original notice/metadata, SQLite integrity and citation checks, repeat-import testing and isolated rollback testing. No publication, verified-knowledge promotion, scholarly endorsement, normalization, real-data search indexing, AI retrieval, generative/external processing, embeddings or training is authorized.

The founder can record that exact decision and import with one command:

```powershell
npm.cmd run knowledge -- local-import tanzil-quran --confirm-tanzil-private-development
```

This command is an explicit founder attestation. An assistant must not run it on the founder's behalf without their specific confirmation. No decision is created by builds, tests, `local-plan` or `local-status`. The receipt binds the actor's limited role, policy, registry, source/version and artifact hashes; it is append-only in the local store. Original notices and attribution are retained inside SQLite and unchanged originals are archived privately. This is separate from every professional/content-review decision.

```powershell
npm.cmd run knowledge -- local-plan tanzil-quran
npm.cmd run knowledge -- local-status
```

## Rowwad boundary

The retained official metadata identifies the translation team, digital version 1.0.21, source and cooperating institutions. [Official terms](https://quranenc.com/en/pdf) require publisher/source credit; the [about page](https://quranenc.com/en/home/about) describes the portal's distribution role without identifying this edition's publisher explicitly. Those roles are not silently merged. No new local Rowwad import is authorized while the required credit and private-processing scope remain unresolved. Existing originals/prepared artifacts are retained. The founder inquiry in `docs/QURANENC_ATTRIBUTION_INQUIRY.md` is a draft only; no message is sent. Tanzil and synthetic development can proceed independently.

## Phase 03 handoff

Search implementation and tests with owned synthetic fixtures can be scoped independently of real religious-data indexing. Real indexing requires its own permission/normalization assessment and explicit decision. Public search requires public eligibility. Assistant retrieval additionally requires AI eligibility. None of these permissions is implied by this private-copy decision, and no Phase 03 implementation is included here.
