-- Preserve legacy rows exactly while allowing explicitly unknown original references.
CREATE TABLE hadith_v2 (
  record_id TEXT NOT NULL, version TEXT NOT NULL, collection TEXT, book TEXT, chapter TEXT,
  source_number TEXT, alternative_references TEXT NOT NULL CHECK(json_valid(alternative_references)),
  arabic_text TEXT, english_translation TEXT, narrator TEXT, edition TEXT,
  PRIMARY KEY(record_id,version), FOREIGN KEY(record_id,version) REFERENCES records(id,version),
  CHECK(arabic_text IS NOT NULL OR english_translation IS NOT NULL)
) STRICT;
INSERT INTO hadith_v2 SELECT * FROM hadith;
CREATE TABLE hadith_gradings_v2 (
  record_id TEXT NOT NULL, version TEXT NOT NULL, ordinal INTEGER NOT NULL,
  grade TEXT NOT NULL, authority TEXT, source_id TEXT NOT NULL REFERENCES sources(id), reference TEXT, notes TEXT,
  language TEXT, classification TEXT, classification_reference TEXT,
  PRIMARY KEY(record_id,version,ordinal), FOREIGN KEY(record_id,version) REFERENCES hadith_v2(record_id,version)
) STRICT;
INSERT INTO hadith_gradings_v2(record_id,version,ordinal,grade,authority,source_id,reference,notes)
  SELECT record_id,version,ordinal,grade,authority,source_id,reference,notes FROM hadith_gradings;
DROP TRIGGER immutable_hadith_gradings_update;
DROP TRIGGER immutable_hadith_gradings_delete;
DROP TRIGGER immutable_hadith_update;
DROP TRIGGER immutable_hadith_delete;
DROP TABLE hadith_gradings;
DROP TABLE hadith;
ALTER TABLE hadith_v2 RENAME TO hadith;
ALTER TABLE hadith_gradings_v2 RENAME TO hadith_gradings;
CREATE TRIGGER immutable_hadith_update BEFORE UPDATE ON hadith BEGIN SELECT RAISE(ABORT,'immutable source-derived data'); END;
CREATE TRIGGER immutable_hadith_delete BEFORE DELETE ON hadith BEGIN SELECT RAISE(ABORT,'immutable source-derived data'); END;
CREATE TRIGGER immutable_hadith_gradings_update BEFORE UPDATE ON hadith_gradings BEGIN SELECT RAISE(ABORT,'immutable source-derived data'); END;
CREATE TRIGGER immutable_hadith_gradings_delete BEFORE DELETE ON hadith_gradings BEGIN SELECT RAISE(ABORT,'immutable source-derived data'); END;
CREATE TABLE hadith_source_categories (
  import_id TEXT NOT NULL REFERENCES imports(id), category_id TEXT NOT NULL, language TEXT NOT NULL,
  parent_id TEXT, exact_title TEXT NOT NULL, source_url TEXT NOT NULL,
  PRIMARY KEY(import_id,category_id,language),
  FOREIGN KEY(import_id,parent_id,language) REFERENCES hadith_source_categories(import_id,category_id,language) DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE TABLE hadith_category_links (
  record_id TEXT NOT NULL, version TEXT NOT NULL, import_id TEXT NOT NULL, category_id TEXT NOT NULL, language TEXT NOT NULL,
  PRIMARY KEY(record_id,version,category_id),
  FOREIGN KEY(record_id,version) REFERENCES hadith(record_id,version),
  FOREIGN KEY(import_id,category_id,language) REFERENCES hadith_source_categories(import_id,category_id,language) DEFERRABLE INITIALLY DEFERRED
) STRICT;
CREATE TRIGGER immutable_hadith_categories_update BEFORE UPDATE ON hadith_source_categories BEGIN SELECT RAISE(ABORT,'immutable source category'); END;
CREATE TRIGGER immutable_hadith_categories_delete BEFORE DELETE ON hadith_source_categories BEGIN SELECT RAISE(ABORT,'immutable source category'); END;
CREATE TRIGGER immutable_hadith_links_update BEFORE UPDATE ON hadith_category_links BEGIN SELECT RAISE(ABORT,'immutable source category mapping'); END;
CREATE TRIGGER immutable_hadith_links_delete BEFORE DELETE ON hadith_category_links BEGIN SELECT RAISE(ABORT,'immutable source category mapping'); END;
