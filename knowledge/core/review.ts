import { KnowledgeStore } from './store.ts';
import { requireHadithEvidenceEligibility } from './hadith.ts';
import { readBounded, safeFile, decodeUtf8, sha256 } from './safety.ts';
import {
  gateApproved,
  permissionAllows,
  requireEvidence,
  requireReviewer,
  requireSourceForIngestion,
  requireSourceForPublication,
} from './registry.ts';
import { canonicalChecksum, validateCitation } from './records.ts';
import { parseJson, requireCondition, stableJson } from './safety.ts';
import { reviewStates, sourceStates } from './types.ts';
import type {
  Artifact,
  Gate,
  ReviewState,
  Source,
  SourceState,
  StoredRecord,
} from './types.ts';

function activeArtifact(source: Source): Artifact {
  const artifact = source.artifacts.find(
    (item) => item.datasetVersion === source.datasetVersion,
  );
  requireCondition(artifact, 'NO_ACTIVE_ARTIFACT');
  return artifact;
}
function reasonRequired(reason: string): void {
  requireCondition(
    reason.trim().length >= 8 && reason.length <= 4096,
    'REVIEW_REASON_REQUIRED',
  );
}

export function reviewSource(
  store: KnowledgeStore,
  sourceId: string,
  gate: Gate,
  actorId: string,
  evidenceIds: string[],
  reason: string,
): void {
  requireCondition(
    store.mode !== 'local-development',
    'LOCAL_DEVELOPMENT_CANNOT_PROMOTE',
  );
  reasonRequired(reason);
  requireReviewer(store.registry, actorId, gate);
  const source = store.getSource(sourceId);
  requireCondition(source, 'UNKNOWN_SOURCE');
  requireCondition(
    !['REJECTED', 'SUSPENDED'].includes(source.state),
    'SOURCE_REVIEW_SUSPENDED',
  );
  const artifact = activeArtifact(source);
  requireEvidence(
    store.registry,
    source,
    gate,
    evidenceIds,
    artifact.sha256,
    null,
  );
  if (gate === 'license')
    requireCondition(
      permissionAllows(source, 'storage') &&
        source.licenseIdentifier &&
        source.licenseUrl &&
        source.attribution,
      'STORAGE_LICENSE_UNVERIFIED',
    );
  source.reviews[gate] = {
    actorId,
    evidenceIds: [...evidenceIds],
    date: new Date().toISOString().slice(0, 10),
    artifactSha256: artifact.sha256,
  };
  store.transaction(() => store.saveSource(source, actorId, reason));
}

export function transitionSource(
  store: KnowledgeStore,
  sourceId: string,
  target: SourceState,
  actorId: string,
  reason: string,
): void {
  requireCondition(
    store.mode !== 'local-development',
    'LOCAL_DEVELOPMENT_CANNOT_PROMOTE',
  );
  reasonRequired(reason);
  requireCondition(sourceStates.includes(target), 'UNKNOWN_SOURCE_STATE');
  const source = store.getSource(sourceId);
  requireCondition(source, 'UNKNOWN_SOURCE');
  const current = source.state;
  if (['REJECTED', 'SUSPENDED'].includes(target))
    requireReviewer(store.registry, actorId, 'source');
  else if (['REJECTED', 'SUSPENDED'].includes(current)) {
    requireReviewer(store.registry, actorId, 'source');
    requireCondition(
      target === 'LICENSE_PENDING',
      'SOURCE_REVIEW_MUST_RESTART',
    );
    source.reviews = {};
  } else {
    const order: SourceState[] = [
      'CANDIDATE',
      'LICENSE_PENDING',
      'LICENSE_VERIFIED',
      'CONTENT_REVIEW_PENDING',
      'APPROVED_FOR_INGESTION',
      'APPROVED_FOR_PUBLICATION',
    ];
    requireCondition(
      order.indexOf(target) === order.indexOf(current) + 1,
      'SOURCE_STATE_SKIP_REJECTED',
    );
    requireReviewer(
      store.registry,
      actorId,
      target === 'APPROVED_FOR_PUBLICATION'
        ? 'publication'
        : target === 'APPROVED_FOR_INGESTION'
          ? 'technical'
          : target === 'LICENSE_VERIFIED'
            ? 'license'
            : 'source',
    );
  }
  source.state = target;
  if (['LICENSE_VERIFIED', 'CONTENT_REVIEW_PENDING'].includes(target))
    requireCondition(
      gateApproved(store.registry, source, 'license', activeArtifact(source)),
      'LICENSE_REVIEW_INCOMPLETE',
    );
  if (target === 'APPROVED_FOR_INGESTION')
    requireSourceForIngestion(store.registry, source, activeArtifact(source));
  if (target === 'APPROVED_FOR_PUBLICATION')
    requireSourceForPublication(store.registry, source, activeArtifact(source));
  store.transaction(() => store.saveSource(source, actorId, reason));
}

const recordGate: Partial<Record<ReviewState, Gate>> = {
  TECHNICAL_VALIDATION: 'technical',
  SOURCE_VERIFICATION: 'source',
  LICENSE_VERIFICATION: 'license',
  SCHOLARLY_REVIEW: 'scholarly',
  EDITORIAL_REVIEW: 'editorial',
  PUBLICATION_APPROVAL: 'publication',
  PUBLISHED: 'publication',
};

function requireRecordHistory(
  store: KnowledgeStore,
  item: StoredRecord,
  includePublished: boolean,
): void {
  const events = store.db
    .prepare(
      'SELECT * FROM review_events WHERE record_id=? AND version=? ORDER BY seq',
    )
    .all(item.record.id, item.record.version);
  const required: ReviewState[] = [
    'TECHNICAL_VALIDATION',
    'SOURCE_VERIFICATION',
    'LICENSE_VERIFICATION',
    'SCHOLARLY_REVIEW',
    'EDITORIAL_REVIEW',
    'PUBLICATION_APPROVAL',
    ...(includePublished ? ['PUBLISHED' as const] : []),
  ];
  let position = 0;
  const source = store.getSource(item.record.sourceId)!;
  const artifact = source.artifacts.find(
    (a) => a.datasetVersion === item.record.datasetVersion,
  );
  requireCondition(artifact, 'UNKNOWN_RECORD_ARTIFACT');
  for (const event of events) {
    if (event.to_state === 'DRAFT') {
      position = 0;
      continue;
    }
    if (
      event.to_state === 'CORRECTION_REQUIRED' ||
      event.to_state === 'WITHDRAWN'
    ) {
      position = 0;
      continue;
    }
    if (event.to_state !== required[position]) continue;
    const gate = recordGate[event.to_state as ReviewState]!;
    requireReviewer(store.registry, event.actor_id as string, gate);
    requireCondition(event.payload_sha256 === item.hash, 'STALE_REVIEW_HASH');
    requireEvidence(
      store.registry,
      source,
      gate,
      parseJson(event.evidence_ids as string) as string[],
      artifact.sha256,
      item.hash,
    );
    position++;
  }
  requireCondition(
    position === required.length,
    'RECORD_REVIEW_HISTORY_INCOMPLETE',
  );
}

export function assertPublicationGates(
  store: KnowledgeStore,
  item: StoredRecord,
  includePublished = false,
  visited = new Set<string>(),
): void {
  requireCondition(
    store.mode !== 'local-development',
    'LOCAL_DEVELOPMENT_NOT_PUBLIC',
  );
  const source = store.getSource(item.record.sourceId);
  requireCondition(source, 'UNKNOWN_SOURCE');
  const artifact = source.artifacts.find(
    (a) => a.datasetVersion === item.record.datasetVersion,
  );
  requireCondition(artifact, 'UNKNOWN_RECORD_ARTIFACT');
  requireSourceForPublication(store.registry, source, artifact);
  if (
    item.record.kind === 'hadith' &&
    (!source.synthetic || item.record.sourceContent)
  )
    requireHadithEvidenceEligibility(item.record);
  requireCondition(
    item.riskFlags.length === 0,
    'SOURCE_INSTRUCTION_RISK_REQUIRES_REVIEW',
  );
  requireCondition(
    item.record.canonicalSha256 === canonicalChecksum(item.record),
    'CANONICAL_CHECKSUM_MISMATCH',
  );
  requireRecordHistory(store, item, includePublished);
  const key = `${item.record.id}@${item.record.version}`;
  requireCondition(!visited.has(key), 'CYCLIC_PUBLICATION_DEPENDENCY');
  visited.add(key);
  const dependencies = new Map<string, StoredRecord>();
  for (const citation of item.record.citations) {
    validateCitation(
      citation,
      (id, version) => store.getRecord(id, version)?.record,
      (id) => store.getSource(id),
    );
    if (
      citation.recordId === item.record.id &&
      citation.recordVersion === item.record.version
    )
      continue;
    const target = store.getRecord(citation.recordId, citation.recordVersion)!;
    dependencies.set(`${target.record.id}@${target.record.version}`, target);
  }
  if (item.record.kind === 'translation') {
    const target = store.getRecord(item.record.ayahId, item.record.ayahVersion);
    requireCondition(target, 'AYAH_REFERENCE_MISSING');
    dependencies.set(`${target.record.id}@${target.record.version}`, target);
  }
  if (item.record.kind === 'tafsir')
    for (const [id, version] of [
      [item.record.startAyahId, item.record.startAyahVersion],
      [item.record.endAyahId, item.record.endAyahVersion],
    ]) {
      const target = store.getRecord(id, version);
      requireCondition(target, 'AYAH_REFERENCE_MISSING');
      dependencies.set(`${id}@${version}`, target);
    }
  if (item.record.kind === 'hadith')
    for (const grade of item.record.gradings) {
      const gradingSource = store.getSource(grade.sourceId);
      requireCondition(gradingSource, 'UNKNOWN_GRADING_SOURCE');
      requireSourceForPublication(
        store.registry,
        gradingSource,
        activeArtifact(gradingSource),
      );
    }
  for (const target of dependencies.values()) {
    requireCondition(target.state === 'PUBLISHED', 'DEPENDENCY_NOT_PUBLISHED');
    assertPublicationGates(store, target, true, new Set(visited));
  }
}

export function transitionRecord(
  store: KnowledgeStore,
  id: string,
  version: string,
  target: ReviewState,
  actorId: string,
  evidenceIds: string[],
  reason: string,
): void {
  requireCondition(
    store.mode !== 'local-development',
    'LOCAL_DEVELOPMENT_CANNOT_PROMOTE',
  );
  reasonRequired(reason);
  requireCondition(reviewStates.includes(target), 'UNKNOWN_REVIEW_STATE');
  store.transaction(() => {
    const item = store.getRecord(id, version);
    requireCondition(item, 'UNKNOWN_RECORD');
    const source = store.getSource(item.record.sourceId)!;
    const artifact = source.artifacts.find(
      (a) => a.datasetVersion === item.record.datasetVersion,
    );
    requireCondition(artifact, 'UNKNOWN_RECORD_ARTIFACT');
    const special = target === 'CORRECTION_REQUIRED' || target === 'WITHDRAWN';
    const restart =
      target === 'DRAFT' &&
      ['CORRECTION_REQUIRED', 'WITHDRAWN'].includes(item.state);
    const gate = special || restart ? 'publication' : recordGate[target];
    requireCondition(gate, 'REVIEW_STATE_SKIP_REJECTED');
    requireReviewer(store.registry, actorId, gate);
    requireEvidence(
      store.registry,
      source,
      gate,
      evidenceIds,
      artifact.sha256,
      item.hash,
    );
    if (!special && !restart) {
      requireCondition(
        reviewStates.indexOf(target) === reviewStates.indexOf(item.state) + 1 &&
          reviewStates.indexOf(target) <= 7,
        'REVIEW_STATE_SKIP_REJECTED',
      );
      requireSourceForIngestion(store.registry, source, artifact);
      if (target === 'PUBLISHED') assertPublicationGates(store, item);
    }
    store.db
      .prepare(
        'INSERT INTO review_events(record_id,version,from_state,to_state,actor_id,evidence_ids,reason,payload_sha256,created_at) VALUES(?,?,?,?,?,?,?,?,?)',
      )
      .run(
        id,
        version,
        item.state,
        target,
        actorId,
        stableJson(evidenceIds),
        reason,
        item.hash,
        new Date().toISOString(),
      );
    store.db
      .prepare('UPDATE records SET review_state=? WHERE id=? AND version=?')
      .run(target, id, version);
  });
}

export function assertRetrievalGates(
  store: KnowledgeStore,
  item: StoredRecord,
  visited = new Set<string>(),
): void {
  requireCondition(
    store.mode !== 'local-development',
    'LOCAL_DEVELOPMENT_NOT_AI_ELIGIBLE',
  );
  const key = `${item.record.id}@${item.record.version}`;
  if (visited.has(key)) return;
  visited.add(key);
  const source = store.getSource(item.record.sourceId)!;
  if (
    item.record.kind === 'hadith' &&
    (!source.synthetic || item.record.sourceContent)
  )
    requireHadithEvidenceEligibility(item.record);
  requireCondition(
    permissionAllows(source, 'retrieval') && permissionAllows(source, 'ai'),
    'MACHINE_USE_PERMISSION_UNVERIFIED',
  );
  const links = item.record.citations
    .filter(
      (c) =>
        c.recordId !== item.record.id ||
        c.recordVersion !== item.record.version,
    )
    .map((c) => [c.recordId, c.recordVersion]);
  if (item.record.kind === 'translation')
    links.push([item.record.ayahId, item.record.ayahVersion]);
  if (item.record.kind === 'tafsir')
    links.push(
      [item.record.startAyahId, item.record.startAyahVersion],
      [item.record.endAyahId, item.record.endAyahVersion],
    );
  for (const [id, version] of links) {
    const target = store.getRecord(id, version);
    requireCondition(target, 'RETRIEVAL_DEPENDENCY_MISSING');
    assertRetrievalGates(store, target, visited);
  }
  if (item.record.kind === 'hadith')
    for (const grading of item.record.gradings) {
      const gradingSource = store.getSource(grading.sourceId)!;
      requireCondition(
        permissionAllows(gradingSource, 'retrieval') &&
          permissionAllows(gradingSource, 'ai'),
        'GRADING_MACHINE_USE_PERMISSION_UNVERIFIED',
      );
    }
}

export function publicationEligibility(
  store: KnowledgeStore,
  id: string,
  version: string,
  purpose: 'publication' | 'retrieval' = 'publication',
): { eligible: boolean; reasons: string[] } {
  try {
    requireCondition(
      store.mode !== 'local-development',
      'LOCAL_DEVELOPMENT_NOT_PUBLIC',
    );
    const item = store.getRecord(id, version);
    requireCondition(item, 'UNKNOWN_RECORD');
    const source = store.getSource(item.record.sourceId)!;
    requireCondition(
      store.mode === 'production' && !source.synthetic,
      'FIXTURE_NOT_PUBLIC',
    );
    requireCondition(item.state === 'PUBLISHED', 'RECORD_NOT_PUBLISHED');
    assertPublicationGates(store, item, true);
    if (purpose === 'retrieval') assertRetrievalGates(store, item);
    return { eligible: true, reasons: [] };
  } catch (error) {
    return {
      eligible: false,
      reasons: [error instanceof Error ? error.message : 'ELIGIBILITY_FAILED'],
    };
  }
}

export function publicationExport(
  store: KnowledgeStore,
  purpose: 'publication' | 'retrieval' = 'publication',
  noticeRoot?: string,
) {
  requireCondition(
    store.mode !== 'local-development',
    'LOCAL_DEVELOPMENT_EXPORT_FORBIDDEN',
  );
  requireCondition(store.mode === 'production', 'FIXTURE_EXPORT_FORBIDDEN');
  const records = store
    .records()
    .filter(
      (item) =>
        publicationEligibility(
          store,
          item.record.id,
          item.record.version,
          purpose,
        ).eligible,
    )
    .map((item) => ({
      record: item.record,
      reviewState: item.state,
      recordSha256: item.hash,
      source: store.getSource(item.record.sourceId)!,
    }));
  const licenseNotices = collectLicenseNotices(
    records.map((item) => ({
      source: item.source,
      datasetVersion: item.record.datasetVersion,
    })),
    noticeRoot,
  );
  return {
    schemaVersion: 1,
    purpose,
    recordCount: records.length,
    records,
    licenseNotices,
  };
}

export function collectLicenseNotices(
  items: { source: Source; datasetVersion: string }[],
  noticeRoot?: string,
): {
  sourceId: string;
  datasetVersion: string;
  sha256: string;
  text: string;
}[] {
  const licenseNotices: {
    sourceId: string;
    datasetVersion: string;
    sha256: string;
    text: string;
  }[] = [];
  for (const item of items) {
    requireCondition(noticeRoot, 'LICENSE_NOTICE_ROOT_REQUIRED');
    const artifact = item.source.artifacts.find(
      (a) => a.datasetVersion === item.datasetVersion,
    );
    requireCondition(artifact, 'UNKNOWN_RECORD_ARTIFACT');
    for (const notice of artifact.notices) {
      if (
        licenseNotices.some(
          (n) => n.sourceId === item.source.id && n.sha256 === notice.sha256,
        )
      )
        continue;
      const bytes = readBounded(
        safeFile(noticeRoot, notice.file, ['.txt', '.md']),
      );
      requireCondition(
        sha256(bytes) === notice.sha256,
        'LICENSE_NOTICE_CHECKSUM_MISMATCH',
      );
      licenseNotices.push({
        sourceId: item.source.id,
        datasetVersion: item.datasetVersion,
        sha256: notice.sha256,
        text: decodeUtf8(bytes),
      });
    }
  }
  return licenseNotices;
}
