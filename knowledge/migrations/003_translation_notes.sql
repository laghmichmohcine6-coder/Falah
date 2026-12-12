-- Source-supplied notes are distinct from the translation of meanings.
CREATE TABLE translation_notes (
  record_id TEXT NOT NULL,
  version TEXT NOT NULL,
  exact_footnotes TEXT NOT NULL,
  PRIMARY KEY(record_id, version),
  FOREIGN KEY(record_id, version) REFERENCES translations(record_id, version)
) STRICT;
CREATE TRIGGER immutable_translation_notes_update BEFORE UPDATE ON translation_notes BEGIN SELECT RAISE(ABORT,'immutable source-derived notes'); END;
CREATE TRIGGER immutable_translation_notes_delete BEFORE DELETE ON translation_notes BEGIN SELECT RAISE(ABORT,'immutable source-derived notes'); END;
