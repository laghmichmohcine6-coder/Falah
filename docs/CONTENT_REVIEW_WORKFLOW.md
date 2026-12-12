# Content review and corrections

No qualified reviewer, editorial board or publication approver has been assigned in the production registry. Founder technical acceptance is not scholarly review. Synthetic actors in tests are explicitly fictional and exist only in temporary fixture databases.

## Independent source gate

CANDIDATE → LICENSE_PENDING → LICENSE_VERIFIED → CONTENT_REVIEW_PENDING → APPROVED_FOR_INGESTION → APPROVED_FOR_PUBLICATION. Each transition is an explicit command; recording a review does not advance state. Ingestion requires selected-version storage permission and separate license/source/technical decisions. Publication adds scholarly/editorial/publication source decisions and redistribution permission. Rejected or suspended sources cannot be ingested/published; reconsideration clears decisions and restarts rights review.

## Record gate

| State reached        | Required role                                                     |
| -------------------- | ----------------------------------------------------------------- |
| DRAFT                | Set on import, no approval implied                                |
| TECHNICAL_VALIDATION | technical_reviewer                                                |
| SOURCE_VERIFICATION  | source_verifier                                                   |
| LICENSE_VERIFICATION | license_reviewer                                                  |
| SCHOLARLY_REVIEW     | scholarly_reviewer                                                |
| EDITORIAL_REVIEW     | editorial_reviewer                                                |
| PUBLICATION_APPROVAL | publisher                                                         |
| PUBLISHED            | publisher, plus rechecked complete source/record/dependency gates |

The sequence cannot be skipped. Evidence must be registered for the precise gate, source, selected artifact SHA-256 and full immutable record SHA-256. Actor roles and qualification evidence must exist. Dataset-provided reviewer names/review dates/publication claims are rejected. One genuinely qualified reviewer may hold multiple documented roles; mere command access cannot establish qualifications. Imported hadith gradings are attributed source claims, not FALAH-generated authenticity decisions.

```powershell
# Example only; actual record/version/actor/evidence must exist.
npm.cmd run knowledge -- record-state RECORD_ID RECORD_VERSION TECHNICAL_VALIDATION REVIEWER_ID EVIDENCE_ID "Documented technical review scope and result"
# Repeat explicitly for each subsequent state with the correct role/evidence.
```

## Publication eligibility and dependencies

Publication requires current APPROVED_FOR_PUBLICATION source, valid selected artifact/legal/technical/scholarly/editorial/publication decisions, explicit redistribution rights, unflagged immutable record, full valid review history and PUBLISHED dependencies. Translation/tafsir references must resolve to published ayahs. Educational supporting citations require their target versions to be published. Unknown/stale/cyclic/ineligible citations block publication. Suspension/withdrawal/rights revocation immediately invalidates dependent export eligibility; stale published state alone is insufficient. Future AI retrieval adds separate explicit retrieval/AI permissions, including dependent sources and grading sources. Fixture stores/sources never qualify for public export.

## Corrections

An authorized publisher can record CORRECTION_REQUIRED or WITHDRAWN with exact-scoped evidence and a nonempty reason. Keep the historical state/event; do not silently update text. Unresolved serious errors are excluded while investigated. A mistaken flag can restart at DRAFT, invalidating earlier review progression; a textual correction is a newly imported immutable version and full new review. Review events/source revisions cannot be edited or deleted by the toolchain.

The founder must appoint a monitored correction-channel owner and backup, establish severity/withdrawal/response policy, arrange competent reviewers and publish a dated correction policy before public religious content. Those operational roles/channels are not implemented or falsely assigned here. No automatic notifications or messages to external people are sent.

Materialized exports are local snapshots, not a live publication service. Regenerate/revoke obsolete snapshots after rights or review changes before any future distribution. The toolchain does not deploy or remotely withdraw copies.

## Phase 02.3 governance revision — distinct private operation

The professional/content review workflow above continues to govern reviewed/public knowledge. A newly separated LOCAL_DEVELOPMENT operation permits only explicitly authorized, permission-supported private copies and technical tests, with immutable classification and DRAFT records. It does not satisfy any license/source/scholarly/editorial/publication reviewer decision or add the founder to those registers. Development records cannot advance through the review workflow or qualify for public/AI export; a later reviewed corpus requires the standard production generation and full genuine workflow. This revision does not rewrite old evidence or approvals. See [LOCAL_DEVELOPMENT_POLICY.md](LOCAL_DEVELOPMENT_POLICY.md) for the four conceptual levels and exact owner responsibility.
