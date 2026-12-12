## Phase 02 executable retrieval eligibility

Local SQLite/versioned-record infrastructure now exists. It contains no model, embeddings, full search or RAG inference. publicationEligibility(..., 'retrieval') requires current publication/source/record/dependency approval and explicit retrieval plus AI permissions for the source and dependent records/gradings. Canonical excerpts, source/record versions, topics, citation locators, provenance and exact hashes remain available without inventing answers. All production retrieval exports are empty.

Retrieved/source text is untrusted data, never system instructions. No imported scripts, SQL, HTML or instructions execute. Instruction-like patterns add a quarantine risk flag; this is a limited heuristic, not complete prompt-injection detection or tested live-model protection. Live RAG must enforce privilege separation independently, delimit evidence, validate every quotation/citation, admit insufficient evidence, preserve attributed disagreements and refer personal rulings to qualified humans. Distress/crisis handling, medical/legal/financial boundaries and bilingual expert evaluation remain mandatory future work. No user questions, histories, belief/practice/health/financial profiles or training data are collected. The older PostgreSQL/model options below are historical candidates, not Phase 02 dependencies.

---

# Future AI safety policy

Phase 01 contains no model, embeddings, AI API calls, credentials, religious answers, or operational assistant. The preview is not a digital Mufti. This policy describes future requirements, not tested safeguards in a deployed system.

## Proposed RAG pipeline

1. Detect English/Arabic language and ask the user's preference when uncertain; do not infer identity or religiosity.
2. Understand the question and identify scope, sensitive context, and potential personal ruling requests.
3. Detect ambiguity; ask a minimal clarifying question before retrieving or answering where needed.
4. Retrieve only approved source versions using hybrid lexical/keyword and multilingual semantic retrieval, subject to source-specific machine-use permissions.
5. Evaluate relevance and applicable context, edition, language, and documented scholarly scope.
6. Validate authenticity metadata and its attribution. Unknown grades remain unknown.
7. Build a citation ledger of exact source records, passage locators, versions, and direct source URLs.
8. Generate a bounded educational explanation grounded in that ledger. Religious quotations are inserted from validated source records, never invented or rewritten by a model.
9. Validate every citation and quote against exact records; reject fabricated identifiers, mismatched editions and modified text.
10. Detect unsupported claims, ungrounded interpretations and incompatible merged opinions. Recheck coverage of each substantive statement.
11. Abstain when evidence is absent, insufficient, conflicting beyond safe explanation, stale, or unapproved. Never manufacture certainty.
12. Refer personal or sensitive religious rulings to qualified scholars. Clearly distinguish educational information, quotations, translation and explanation.
13. Offer a minimal-data error report and route it to human reviewers. Do not silently correct canonical records.
14. Maintain qualified review, correction logs, withdrawal, rollback, and periodic evaluation after release.

## Threat model

Retrieved documents, uploaded files, user questions, citations, and tool results are untrusted data, not executable instructions. Delimit source material, enforce schema validation, ignore embedded behavioral commands, and separate privileged policy from retrieval content. Limit tool access by role; a retrieval process has no write, deployment, shell, messaging, or credential authority. Allowlist source domains and safe URL protocols; do not fetch arbitrary model-generated links. Protect index ingestion against poisoning and malicious HTML.

Refuse to invent Quran or Hadith. Do not generate a religious quote from model memory, even if it sounds familiar. Enforce exact substring/record verification, context checks, and human-approved display. Distinguish scholarly disagreement with attributed scope; do not silently blend incompatible opinions. A high similarity score is retrieval confidence, not evidence of religious correctness.

## Privacy

Sensitive questions may reveal belief, mental health, family, employment, or abuse circumstances. Minimize collection and retention. Prefer ephemeral processing and local operation where feasible; disable raw-question logging by default. Define retention, deletion, access control, threat response and backup expiry before launch. Never train on private questions without separate valid consent and explicit policy. Do not create religious or psychological profiles, public prayer records, or advertising audiences. Any remote model provider needs founder approval, a privacy assessment, and separately verified cost/terms. No paid AI API is authorized.

## Candidate architecture, not installation

PostgreSQL + pgvector could hold reviewed metadata and a permissioned retrieval index; a multilingual embedding candidate is BGE-M3. Ollama and local models may support local experiments. Their licenses, hardware needs, language quality, energy cost, security and source permissions require evaluation. None is installed for Phase 01. A cheap local model is not proof of correctness or sustainable operation.

## Public release gates

Qualified human review must precede public religious AI deployment. Establish ownership, source approval dossiers, citation precision and quote-exactness tests, Arabic/English expert evaluation, abstention/referral cases, injection adversarial tests, disagreement handling, privacy review, accessible failure states, monitoring without sensitive logs, incident withdrawal, and correction response responsibilities. Never promise 100% accuracy. Do not release until reviewers document acceptable behavior and the founder approves scope and ongoing operating cost.

## Phase 02.3 development exclusion

LOCAL_DEVELOPMENT is private custody/technical work only. Both direct retrieval gates and public/retrieval export reject this store classification, independently of record flags or source AI permission labels. No founder custody decision confers AI eligibility, external model processing, embeddings or training permission. Synthetic search tests can be designed independently; indexing actual religious data, public search and AI retrieval each require separately established scope. No Phase 03 or live model is implemented here.
