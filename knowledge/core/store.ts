import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJson, requireCondition, sha256, stableJson } from './safety.ts';
import { validateRegistry } from './registry.ts';
import type {
  KnowledgeRecord,
  Registry,
  Source,
  StoredRecord,
  ReviewState,
} from './types.ts';

export class KnowledgeStore {
  db: DatabaseSync;
  registry: Registry;
  readonly mode: 'production' | 'fixture' | 'local-development';
  constructor(
    file: string,
    registry: Registry,
    mode: 'production' | 'fixture' | 'local-development' = 'production',
  ) {
    validateRegistry(registry);
    this.registry = structuredClone(registry);
    this.mode = mode;
    Object.defineProperty(this, 'mode', {
      value: mode,
      writable: false,
      configurable: false,
      enumerable: true,
    });
    requireCondition(
      mode === 'fixture' ||
        mode === 'local-development' ||
        registry.sources.every((source) => !source.synthetic),
      'FIXTURE_IN_PRODUCTION_REGISTRY',
    );
    if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true });
    this.db = new DatabaseSync(file, {
      allowExtension: false,
      enableForeignKeyConstraints: true,
    });
    try {
      this.db.exec(
        'PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=5000; PRAGMA synchronous=FULL;',
      );
      if (file !== ':memory:') this.db.exec('PRAGMA journal_mode=WAL');
      this.migrate();
      this.transaction(() => {
        const existing = this.db
          .prepare('SELECT value FROM store_meta WHERE key=?')
          .get('mode');
        requireCondition(
          !existing || existing.value === mode,
          'STORE_MODE_MISMATCH',
        );
        this.db
          .prepare('INSERT OR IGNORE INTO store_meta(key,value) VALUES(?,?)')
          .run('mode', mode);
        for (const source of registry.sources) {
          const encoded = stableJson(source),
            digest = sha256(encoded);
          const old = this.db
            .prepare('SELECT registry_hash FROM sources WHERE id=?')
            .get(source.id);
          requireCondition(
            !old || old.registry_hash === digest,
            'REGISTRY_CHANGED_REQUIRES_REVIEW',
            source.id,
          );
          if (!old) {
            this.db
              .prepare(
                'INSERT INTO sources(id,registry_hash,state,payload) VALUES(?,?,?,?)',
              )
              .run(source.id, digest, source.state, encoded);
            this.db
              .prepare(
                'INSERT INTO source_revisions(source_id,payload_sha256,payload,actor_id,reason,created_at) VALUES(?,?,?,?,?,?)',
              )
              .run(
                source.id,
                digest,
                encoded,
                'system-registry',
                'Initial registry registration; no approval implied',
                new Date().toISOString(),
              );
          }
        }
        // Permissions/reviewer evidence and taxonomy are a trusted local configuration,
        // and must not silently drift while existing approval histories rely on them.
        const contextHash = sha256(
          stableJson({
            evidence: registry.evidence,
            reviewers: registry.reviewers,
            topics: registry.topics,
          }),
        );
        const previous = this.db
          .prepare('SELECT value FROM store_meta WHERE key=?')
          .get('context_hash');
        requireCondition(
          !previous || previous.value === contextHash,
          'REGISTRY_CONTEXT_CHANGED_REQUIRES_MIGRATION',
        );
        this.db
          .prepare('INSERT OR IGNORE INTO store_meta(key,value) VALUES(?,?)')
          .run('context_hash', contextHash);
        for (const topic of registry.topics)
          this.db
            .prepare('INSERT OR IGNORE INTO topics(id,payload) VALUES(?,?)')
            .run(topic.id, stableJson(topic));
      });
    } catch (error) {
      this.db.close();
      throw error;
    }
  }
  migrate(): void {
    this.db.exec(
      'CREATE TABLE IF NOT EXISTS schema_migrations(name TEXT PRIMARY KEY, sha256 TEXT NOT NULL) STRICT',
    );
    const folder = fileURLToPath(new URL('../migrations/', import.meta.url));
    for (const name of readdirSync(folder)
      .filter((name) => /^\d{3}_[a-z_]+\.sql$/.test(name))
      .sort()) {
      const sql = readFileSync(path.join(folder, name), 'utf8'),
        hash = sha256(sql);
      const old = this.db
        .prepare('SELECT sha256 FROM schema_migrations WHERE name=?')
        .get(name);
      requireCondition(
        !old || old.sha256 === hash,
        'MIGRATION_CHECKSUM_MISMATCH',
      );
      if (!old)
        this.transaction(() => {
          this.db.exec(sql);
          this.db
            .prepare('INSERT INTO schema_migrations(name,sha256) VALUES(?,?)')
            .run(name, hash);
        });
    }
  }
  transaction<T>(work: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  close(): void {
    this.db.close();
  }
  getSource(id: string): Source | undefined {
    const row = this.db
      .prepare('SELECT payload FROM sources WHERE id=?')
      .get(id);
    return row ? (parseJson(row.payload as string) as Source) : undefined;
  }
  saveSource(source: Source, actorId: string, reason: string): void {
    const encoded = stableJson(source);
    this.db
      .prepare('UPDATE sources SET state=?,payload=? WHERE id=?')
      .run(source.state, encoded, source.id);
    this.db
      .prepare(
        'INSERT INTO source_revisions(source_id,payload_sha256,payload,actor_id,reason,created_at) VALUES(?,?,?,?,?,?)',
      )
      .run(
        source.id,
        sha256(encoded),
        encoded,
        actorId,
        reason,
        new Date().toISOString(),
      );
  }
  getRecord(id: string, version: string): StoredRecord | undefined {
    const row = this.db
      .prepare('SELECT * FROM records WHERE id=? AND version=?')
      .get(id, version);
    if (!row) return undefined;
    const record = parseJson(row.payload as string) as KnowledgeRecord;
    requireCondition(
      sha256(stableJson(record)) === row.payload_sha256,
      'STORED_RECORD_INTEGRITY_FAILURE',
    );
    return {
      record,
      hash: row.payload_sha256 as string,
      state: row.review_state as ReviewState,
      riskFlags: parseJson(row.risk_flags as string) as string[],
      importId: row.import_id as string,
    };
  }
  records(): StoredRecord[] {
    return this.db
      .prepare('SELECT id,version FROM records ORDER BY id,version')
      .all()
      .map((row) => this.getRecord(row.id as string, row.version as string)!);
  }
  sources(): Source[] {
    return this.db
      .prepare('SELECT id FROM sources ORDER BY id')
      .all()
      .map((row) => this.getSource(row.id as string)!);
  }
  counts(): Record<string, number> {
    const result: Record<string, number> = {
      sources: this.sources().length,
      records: 0,
      surah: 0,
      ayah: 0,
      translation: 0,
      hadith: 0,
      tafsir: 0,
      education: 0,
      published: 0,
      synthetic: 0,
    };
    for (const item of this.records()) {
      result.records++;
      result[item.record.kind]++;
      if (item.state === 'PUBLISHED') result.published++;
      if (this.getSource(item.record.sourceId)!.synthetic) result.synthetic++;
    }
    return result;
  }
}
