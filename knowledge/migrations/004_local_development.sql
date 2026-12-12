-- Explicit custody/development decisions are separate from reviewer/source approvals.
CREATE TABLE local_development_decisions (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sources(id),
  artifact_sha256 TEXT NOT NULL,
  decision_sha256 TEXT NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload))
) STRICT;
CREATE TABLE import_local_decisions (
  import_id TEXT PRIMARY KEY REFERENCES imports(id),
  decision_id TEXT NOT NULL REFERENCES local_development_decisions(id)
) STRICT;
CREATE TABLE import_notices (
  import_id TEXT NOT NULL REFERENCES imports(id),
  filename TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  exact_text TEXT NOT NULL,
  attribution TEXT NOT NULL,
  PRIMARY KEY(import_id, filename)
) STRICT;
CREATE TRIGGER immutable_local_decisions_update BEFORE UPDATE ON local_development_decisions BEGIN SELECT RAISE(ABORT,'immutable development decision'); END;
CREATE TRIGGER immutable_local_decisions_delete BEFORE DELETE ON local_development_decisions BEGIN SELECT RAISE(ABORT,'immutable development decision'); END;
CREATE TRIGGER immutable_import_local_update BEFORE UPDATE ON import_local_decisions BEGIN SELECT RAISE(ABORT,'immutable development classification'); END;
CREATE TRIGGER immutable_import_local_delete BEFORE DELETE ON import_local_decisions BEGIN SELECT RAISE(ABORT,'immutable development classification'); END;
CREATE TRIGGER immutable_import_notices_update BEFORE UPDATE ON import_notices BEGIN SELECT RAISE(ABORT,'immutable original notice'); END;
CREATE TRIGGER immutable_import_notices_delete BEFORE DELETE ON import_notices BEGIN SELECT RAISE(ABORT,'immutable original notice'); END;
CREATE TRIGGER immutable_store_mode_update BEFORE UPDATE ON store_meta WHEN OLD.key='mode' OR NEW.key='mode' BEGIN SELECT RAISE(ABORT,'immutable store classification'); END;
CREATE TRIGGER immutable_store_mode_delete BEFORE DELETE ON store_meta WHEN OLD.key='mode' BEGIN SELECT RAISE(ABORT,'immutable store classification'); END;
