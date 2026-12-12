CREATE TABLE store_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
CREATE TABLE sources (
  id TEXT PRIMARY KEY, registry_hash TEXT NOT NULL, state TEXT NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  CHECK(state = json_extract(payload, '$.state'))
) STRICT;
CREATE TABLE source_revisions (
  seq INTEGER PRIMARY KEY, source_id TEXT NOT NULL REFERENCES sources(id),
  payload_sha256 TEXT NOT NULL, payload TEXT NOT NULL CHECK(json_valid(payload)),
  actor_id TEXT NOT NULL, reason TEXT NOT NULL, created_at TEXT NOT NULL
) STRICT;
CREATE TABLE imports (
  id TEXT PRIMARY KEY, source_id TEXT NOT NULL REFERENCES sources(id), dataset_version TEXT NOT NULL,
  raw_sha256 TEXT NOT NULL, raw_file TEXT NOT NULL, report TEXT NOT NULL CHECK(json_valid(report)),
  UNIQUE(source_id, dataset_version)
) STRICT;
CREATE TABLE records (
  id TEXT NOT NULL, version TEXT NOT NULL, source_id TEXT NOT NULL REFERENCES sources(id),
  dataset_version TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('surah','ayah','translation','hadith','tafsir','education')),
  language TEXT NOT NULL CHECK(language IN ('ar','en')), payload TEXT NOT NULL CHECK(json_valid(payload)),
  payload_sha256 TEXT NOT NULL, canonical_sha256 TEXT NOT NULL, natural_key TEXT NOT NULL UNIQUE,
  import_id TEXT NOT NULL REFERENCES imports(id) DEFERRABLE INITIALLY DEFERRED,
  review_state TEXT NOT NULL DEFAULT 'DRAFT' CHECK(review_state IN ('DRAFT','TECHNICAL_VALIDATION','SOURCE_VERIFICATION','LICENSE_VERIFICATION','SCHOLARLY_REVIEW','EDITORIAL_REVIEW','PUBLICATION_APPROVAL','PUBLISHED','CORRECTION_REQUIRED','WITHDRAWN')),
  risk_flags TEXT NOT NULL CHECK(json_valid(risk_flags)), PRIMARY KEY(id,version)
) STRICT;
CREATE TABLE quran_surahs (
  record_id TEXT NOT NULL, version TEXT NOT NULL, surah_number INTEGER NOT NULL CHECK(surah_number BETWEEN 1 AND 114),
  arabic_name TEXT NOT NULL, transliteration TEXT, english_name TEXT, ayah_count INTEGER NOT NULL CHECK(ayah_count>0), numbering TEXT NOT NULL,
  PRIMARY KEY(record_id,version), FOREIGN KEY(record_id,version) REFERENCES records(id,version)
) STRICT;
CREATE TABLE quran_ayahs (
  record_id TEXT NOT NULL, version TEXT NOT NULL, surah_number INTEGER NOT NULL CHECK(surah_number BETWEEN 1 AND 114),
  ayah_number INTEGER NOT NULL CHECK(ayah_number>0), exact_arabic_text TEXT NOT NULL, script TEXT NOT NULL, numbering TEXT NOT NULL,
  PRIMARY KEY(record_id,version), FOREIGN KEY(record_id,version) REFERENCES records(id,version)
) STRICT;
CREATE TABLE translations (
  record_id TEXT NOT NULL, version TEXT NOT NULL, ayah_id TEXT NOT NULL, ayah_version TEXT NOT NULL,
  language TEXT NOT NULL, translated_text TEXT NOT NULL, translator TEXT NOT NULL, edition TEXT NOT NULL, license_identifier TEXT NOT NULL,
  PRIMARY KEY(record_id,version), FOREIGN KEY(record_id,version) REFERENCES records(id,version),
  FOREIGN KEY(ayah_id,ayah_version) REFERENCES quran_ayahs(record_id,version) DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE TABLE hadith (
  record_id TEXT NOT NULL, version TEXT NOT NULL, collection TEXT NOT NULL, book TEXT NOT NULL, chapter TEXT,
  source_number TEXT NOT NULL, alternative_references TEXT NOT NULL CHECK(json_valid(alternative_references)),
  arabic_text TEXT, english_translation TEXT, narrator TEXT, edition TEXT NOT NULL,
  PRIMARY KEY(record_id,version), FOREIGN KEY(record_id,version) REFERENCES records(id,version),
  CHECK(arabic_text IS NOT NULL OR english_translation IS NOT NULL)
) STRICT;
CREATE TABLE hadith_gradings (
  record_id TEXT NOT NULL, version TEXT NOT NULL, ordinal INTEGER NOT NULL,
  grade TEXT NOT NULL, authority TEXT NOT NULL, source_id TEXT NOT NULL REFERENCES sources(id), reference TEXT NOT NULL, notes TEXT,
  PRIMARY KEY(record_id,version,ordinal), FOREIGN KEY(record_id,version) REFERENCES hadith(record_id,version)
) STRICT;
CREATE TABLE tafsir (
  record_id TEXT NOT NULL, version TEXT NOT NULL, start_ayah_id TEXT NOT NULL, start_ayah_version TEXT NOT NULL,
  end_ayah_id TEXT NOT NULL, end_ayah_version TEXT NOT NULL, work_title TEXT NOT NULL, author TEXT NOT NULL,
  publisher TEXT NOT NULL, edition TEXT NOT NULL, language TEXT NOT NULL, original_excerpt TEXT NOT NULL,
  page_reference TEXT NOT NULL, license_identifier TEXT NOT NULL, editorial_notes TEXT NOT NULL CHECK(json_valid(editorial_notes)),
  PRIMARY KEY(record_id,version), FOREIGN KEY(record_id,version) REFERENCES records(id,version),
  FOREIGN KEY(start_ayah_id,start_ayah_version) REFERENCES quran_ayahs(record_id,version) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(end_ayah_id,end_ayah_version) REFERENCES quran_ayahs(record_id,version) DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE TABLE educational_content (
  record_id TEXT NOT NULL, version TEXT NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL,
  audience TEXT NOT NULL CHECK(json_valid(audience)), difficulty TEXT NOT NULL, summary TEXT NOT NULL,
  main_content TEXT NOT NULL, objectives TEXT NOT NULL CHECK(json_valid(objectives)), author TEXT NOT NULL,
  related_quran TEXT NOT NULL CHECK(json_valid(related_quran)), related_hadith TEXT NOT NULL CHECK(json_valid(related_hadith)),
  revision_history TEXT NOT NULL CHECK(json_valid(revision_history)), related_content TEXT NOT NULL CHECK(json_valid(related_content)),
  PRIMARY KEY(record_id,version), FOREIGN KEY(record_id,version) REFERENCES records(id,version)
) STRICT;
CREATE TABLE citations (
  owner_id TEXT NOT NULL, owner_version TEXT NOT NULL, citation_id TEXT NOT NULL,
  source_id TEXT NOT NULL REFERENCES sources(id), target_id TEXT NOT NULL, target_version TEXT NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)), PRIMARY KEY(owner_id,owner_version,citation_id),
  FOREIGN KEY(owner_id,owner_version) REFERENCES records(id,version),
  FOREIGN KEY(target_id,target_version) REFERENCES records(id,version) DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE TABLE topics (id TEXT PRIMARY KEY, payload TEXT NOT NULL CHECK(json_valid(payload))) STRICT;
CREATE TABLE record_topics (
  record_id TEXT NOT NULL, version TEXT NOT NULL, topic_id TEXT NOT NULL REFERENCES topics(id),
  PRIMARY KEY(record_id,version,topic_id), FOREIGN KEY(record_id,version) REFERENCES records(id,version)
) STRICT;
CREATE TABLE search_text (
  record_id TEXT NOT NULL, version TEXT NOT NULL, normalization_version TEXT NOT NULL,
  normalized_text TEXT NOT NULL, canonical_sha256 TEXT NOT NULL, PRIMARY KEY(record_id,version,normalization_version),
  FOREIGN KEY(record_id,version) REFERENCES records(id,version)
) STRICT;
CREATE TABLE review_events (
  seq INTEGER PRIMARY KEY, record_id TEXT NOT NULL, version TEXT NOT NULL,
  from_state TEXT NOT NULL, to_state TEXT NOT NULL, actor_id TEXT NOT NULL,
  evidence_ids TEXT NOT NULL CHECK(json_valid(evidence_ids)), reason TEXT NOT NULL,
  payload_sha256 TEXT NOT NULL, created_at TEXT NOT NULL,
  FOREIGN KEY(record_id,version) REFERENCES records(id,version)
) STRICT;
CREATE INDEX records_source_version ON records(source_id,dataset_version);
CREATE INDEX records_state ON records(review_state);
CREATE INDEX citations_target ON citations(target_id,target_version);
CREATE INDEX ayah_locator ON quran_ayahs(numbering,script,surah_number,ayah_number);
CREATE TRIGGER immutable_record_body BEFORE UPDATE OF id,version,source_id,dataset_version,kind,language,payload,payload_sha256,canonical_sha256,natural_key,import_id,risk_flags ON records BEGIN SELECT RAISE(ABORT,'immutable record; import a new version'); END;
CREATE TRIGGER immutable_record_delete BEFORE DELETE ON records BEGIN SELECT RAISE(ABORT,'withdraw records instead'); END;
CREATE TRIGGER immutable_review_update BEFORE UPDATE ON review_events BEGIN SELECT RAISE(ABORT,'append-only review history'); END;
CREATE TRIGGER immutable_review_delete BEFORE DELETE ON review_events BEGIN SELECT RAISE(ABORT,'append-only review history'); END;
CREATE TRIGGER immutable_source_revision_update BEFORE UPDATE ON source_revisions BEGIN SELECT RAISE(ABORT,'append-only source history'); END;
CREATE TRIGGER immutable_source_revision_delete BEFORE DELETE ON source_revisions BEGIN SELECT RAISE(ABORT,'append-only source history'); END;
