import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateSchema } from './schema.ts';
import { parseJson, requireCondition, stableJson, sha256 } from './safety.ts';
import type {
  Artifact,
  Gate,
  PermissionName,
  Registry,
  Reviewer,
  Role,
  Source,
  Topic,
} from './types.ts';

export const gateRoles: Record<Gate, Role> = {
  license: 'license_reviewer',
  source: 'source_verifier',
  technical: 'technical_reviewer',
  scholarly: 'scholarly_reviewer',
  editorial: 'editorial_reviewer',
  publication: 'publisher',
};
export function validateTaxonomy(topics: Topic[]): void {
  const ids = new Set(topics.map((topic) => topic.id));
  requireCondition(ids.size === topics.length, 'DUPLICATE_TOPIC');
  for (const topic of topics) {
    requireCondition(
      topic.parent === null || ids.has(topic.parent),
      'UNKNOWN_TOPIC_PARENT',
    );
    requireCondition(
      topic.related.every((id) => ids.has(id) && id !== topic.id),
      'UNKNOWN_RELATED_TOPIC',
    );
    const visited = new Set<string>([topic.id]);
    let parent = topic.parent;
    while (parent) {
      requireCondition(!visited.has(parent), 'TOPIC_CYCLE');
      visited.add(parent);
      parent = topics.find((item) => item.id === parent)!.parent;
    }
  }
}
export function permissionAllows(
  source: Source,
  name: PermissionName,
): boolean {
  const permission = source.permissions[name];
  return permission.status === 'ALLOWED' && permission.evidenceIds.length > 0;
}
export function requireReviewer(
  registry: Registry,
  actorId: string,
  gate: Gate,
): Reviewer {
  const actor = registry.reviewers.find((item) => item.id === actorId);
  requireCondition(
    actor && actor.roles.includes(gateRoles[gate]),
    'UNAUTHORIZED_REVIEWER',
  );
  requireCondition(
    actor.qualificationEvidenceIds.length > 0 &&
      actor.qualificationEvidenceIds.every((id) =>
        registry.evidence.some((item) => item.id === id),
      ),
    'MISSING_QUALIFICATIONS',
  );
  return actor;
}
export function requireEvidence(
  registry: Registry,
  source: Source,
  gate: Gate,
  evidenceIds: string[],
  artifactSha: string,
  recordHash: string | null,
): void {
  requireCondition(evidenceIds.length > 0, 'MISSING_REVIEW_EVIDENCE');
  for (const id of evidenceIds) {
    const evidence = registry.evidence.find((item) => item.id === id);
    requireCondition(
      evidence &&
        evidence.kind === gate &&
        evidence.sourceId === source.id &&
        evidence.artifactSha256 === artifactSha &&
        evidence.recordSha256 === recordHash,
      'REVIEW_EVIDENCE_SCOPE_MISMATCH',
    );
  }
}
export function gateApproved(
  registry: Registry,
  source: Source,
  gate: Gate,
  artifact: Artifact,
): boolean {
  const decision = source.reviews[gate];
  if (!decision || decision.artifactSha256 !== artifact.sha256) return false;
  try {
    requireReviewer(registry, decision.actorId, gate);
    requireEvidence(
      registry,
      source,
      gate,
      decision.evidenceIds,
      artifact.sha256,
      null,
    );
    return true;
  } catch {
    return false;
  }
}
export function requireSourceForIngestion(
  registry: Registry,
  source: Source,
  artifact: Artifact,
): void {
  requireCondition(
    source.edition && source.publisher,
    'SOURCE_EDITION_UNVERIFIED',
  );
  requireCondition(
    source.datasetVersion === artifact.datasetVersion,
    'SOURCE_ARTIFACT_NOT_CURRENT',
  );
  requireCondition(
    ['APPROVED_FOR_INGESTION', 'APPROVED_FOR_PUBLICATION'].includes(
      source.state,
    ),
    'SOURCE_NOT_APPROVED_FOR_INGESTION',
  );
  requireCondition(
    permissionAllows(source, 'storage') &&
      source.licenseIdentifier &&
      source.licenseUrl &&
      source.attribution,
    'STORAGE_LICENSE_UNVERIFIED',
  );
  requireCondition(
    ['license', 'source', 'technical'].every((gate) =>
      gateApproved(registry, source, gate as Gate, artifact),
    ),
    'SOURCE_REVIEW_INCOMPLETE',
  );
}
export function requireSourceForPublication(
  registry: Registry,
  source: Source,
  artifact: Artifact,
): void {
  requireSourceForIngestion(registry, source, artifact);
  requireCondition(
    source.state === 'APPROVED_FOR_PUBLICATION' &&
      permissionAllows(source, 'redistribution'),
    'SOURCE_NOT_APPROVED_FOR_PUBLICATION',
  );
  requireCondition(
    ['scholarly', 'editorial', 'publication'].every((gate) =>
      gateApproved(registry, source, gate as Gate, artifact),
    ),
    'SOURCE_PUBLICATION_REVIEW_INCOMPLETE',
  );
}
export function validateRegistry(value: unknown): asserts value is Registry {
  validateSchema(value, 'registry');
  const registry = value as Registry;
  for (const collection of [
    registry.sources,
    registry.evidence,
    registry.reviewers,
    registry.topics,
  ])
    requireCondition(
      new Set(collection.map((item) => item.id)).size === collection.length,
      'DUPLICATE_REGISTRY_ID',
    );
  validateTaxonomy(registry.topics);
  const evidenceIds = new Set(registry.evidence.map((item) => item.id));
  for (const evidence of registry.evidence)
    requireCondition(
      registry.sources.some((source) => source.id === evidence.sourceId),
      'UNKNOWN_EVIDENCE_SOURCE',
    );
  for (const reviewer of registry.reviewers)
    requireCondition(
      reviewer.qualificationEvidenceIds.every((id) => evidenceIds.has(id)),
      'UNKNOWN_QUALIFICATION_EVIDENCE',
    );
  for (const source of registry.sources) {
    requireCondition(
      source.synthetic === source.id.startsWith('fixture-') &&
        (source.category === 'fixture') === source.synthetic,
      'FIXTURE_SOURCE_LABEL_MISMATCH',
    );
    requireCondition(
      source.evidenceIds.every((id) => evidenceIds.has(id)),
      'UNKNOWN_SOURCE_EVIDENCE',
    );
    for (const permission of Object.values(source.permissions)) {
      requireCondition(
        permission.evidenceIds.every((id) =>
          registry.evidence.some(
            (e) => e.id === id && e.sourceId === source.id,
          ),
        ),
        'UNKNOWN_PERMISSION_EVIDENCE',
      );
      if (permission.status !== 'UNKNOWN')
        requireCondition(
          permission.evidenceIds.length > 0,
          'MISSING_PERMISSION_EVIDENCE',
        );
    }
    requireCondition(
      new Set(source.artifacts.map((a) => a.datasetVersion)).size ===
        source.artifacts.length,
      'DUPLICATE_ARTIFACT_VERSION',
    );
    for (const artifact of source.artifacts) {
      requireCondition(
        new Set((artifact.upstreamFiles ?? []).map((item) => item.file))
          .size === (artifact.upstreamFiles ?? []).length,
        'DUPLICATE_UPSTREAM_FILENAME',
      );
      const allowedHosts = [source.officialWebsite, source.datasetLocation]
        .filter((url): url is string => url !== null)
        .map((url) => new URL(url).host);
      requireCondition(
        allowedHosts.includes(new URL(artifact.officialUrl).host),
        'UNOFFICIAL_ARTIFACT_ORIGIN',
      );
      if (artifact.profile) {
        const profile = artifact.profile;
        requireCondition(
          profile.surahAyahCounts.length === profile.expectedSurahs &&
            profile.surahAyahCounts.reduce((sum, count) => sum + count, 0) ===
              profile.expectedAyahs,
          'INVALID_QURAN_PROFILE_COUNTS',
        );
        requireCondition(
          profile.evidenceIds.every((id) => evidenceIds.has(id)),
          'UNKNOWN_PROFILE_EVIDENCE',
        );
        requireCondition(
          profile.surahs.length === profile.expectedSurahs &&
            profile.surahs.every(
              (s, index) =>
                s.number >= 1 &&
                s.number <= 114 &&
                (index === 0 || s.number > profile.surahs[index - 1].number),
            ),
          'INVALID_SURAH_METADATA',
        );
        if (profile.coverage === 'complete')
          requireCondition(
            profile.expectedSurahs === 114 &&
              profile.surahs.every((s, index) => s.number === index + 1),
            'INCOMPLETE_SURAH_PROFILE',
          );
        if (
          profile.numbering === 'kufi-6236' &&
          profile.coverage === 'complete'
        )
          requireCondition(
            profile.expectedSurahs === 114 && profile.expectedAyahs === 6236,
            'INVALID_COMPLETE_QURAN_COUNTS',
          );
      }
      if (
        source.datasetVersion === artifact.datasetVersion &&
        ['APPROVED_FOR_INGESTION', 'APPROVED_FOR_PUBLICATION'].includes(
          source.state,
        )
      )
        requireSourceForIngestion(registry, source, artifact);
      if (
        source.datasetVersion === artifact.datasetVersion &&
        source.state === 'APPROVED_FOR_PUBLICATION'
      )
        requireSourceForPublication(registry, source, artifact);
    }
    if (
      [
        'LICENSE_VERIFIED',
        'CONTENT_REVIEW_PENDING',
        'APPROVED_FOR_INGESTION',
        'APPROVED_FOR_PUBLICATION',
      ].includes(source.state)
    ) {
      requireCondition(source.artifacts.length > 0, 'NO_SELECTED_ARTIFACT');
      const current = source.artifacts.find(
        (artifact) => artifact.datasetVersion === source.datasetVersion,
      );
      requireCondition(
        current && gateApproved(registry, source, 'license', current),
        'LICENSE_REVIEW_INCOMPLETE',
      );
    }
  }
}
export function loadRegistry(
  directory = fileURLToPath(new URL('../registry/', import.meta.url)),
): Registry {
  const read = (name: string) =>
    parseJson(readFileSync(`${directory}/${name}.json`, 'utf8'));
  const result = {
    schemaVersion: 1,
    sources: read('sources'),
    evidence: read('evidence'),
    reviewers: read('reviewers'),
    topics: read('topics'),
  };
  validateRegistry(result);
  return result;
}
export const registryDigest = (registry: Registry): string =>
  sha256(stableJson(registry));
