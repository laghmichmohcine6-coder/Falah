import { permissionAllows, registryDigest } from './registry.ts';
import { requireCondition, sha256, stableJson } from './safety.ts';
import type { Artifact, Registry, Source } from './types.ts';

export const localPolicy = {
  revision: 'phase-02.3-local-v1',
  classification: 'LOCAL_DEVELOPMENT',
  permitted: [
    'verbatim-local-storage',
    'structural-and-citation-validation',
    'sqlite-integrity-checks',
    'idempotent-reimport',
    'isolated-rollback-test',
  ],
  forbidden: [
    'canonical-modification',
    'normalization',
    'real-data-search-indexing',
    'verified-knowledge-promotion',
    'public-display',
    'public-export',
    'ai-retrieval',
    'generative-ai',
    'external-model-processing',
    'embeddings',
    'training',
  ],
  legalEvidence: [
    'https://tanzil.net/docs/Text_License',
    'https://tanzil.net/docs/Quran_Metadata',
  ],
  attribution:
    'Tanzil Project — https://tanzil.net/; Quran text 1.1. Quran metadata supplied by Tanzil.info, (C) 2008-2009, version 1.0, supplied license declaration cc-by. Retain all supplied notices and original files.',
} as const;
export const localPolicySha256 = sha256(stableJson(localPolicy));
export const founderConfirmation = 'CONFIRM_TANZIL_PRIVATE_LOCAL_DEVELOPMENT';
export interface LocalDevelopmentDecision {
  schemaVersion: 1;
  id: string;
  actorId: string;
  actorRole: 'founder' | 'synthetic-test-actor';
  professionalQualificationsClaimed: false;
  confirmedAt: string;
  confirmation: string;
  confirmationBasis: string;
  policySha256: string;
  registrySha256: string;
  sourceId: string;
  datasetVersion: string;
  artifactSha256: string;
  synthetic: boolean;
}
export function makeLocalDecision(
  registry: Registry,
  source: Source,
  artifact: Artifact,
  confirmation: string,
  basis: string,
  synthetic = false,
): LocalDevelopmentDecision {
  requireCondition(
    confirmation === founderConfirmation && basis.trim().length >= 12,
    'EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED',
  );
  const actorId = synthetic
    ? 'fixture-founder-not-a-real-person'
    : 'project-founder';
  const scope = {
    actorId,
    policySha256: localPolicySha256,
    registrySha256: registryDigest(registry),
    sourceId: source.id,
    datasetVersion: artifact.datasetVersion,
    artifactSha256: artifact.sha256,
    synthetic,
  };
  return {
    schemaVersion: 1,
    id: sha256(stableJson(scope)),
    ...scope,
    actorRole: synthetic ? 'synthetic-test-actor' : 'founder',
    professionalQualificationsClaimed: false,
    confirmedAt: new Date().toISOString(),
    confirmation,
    confirmationBasis: basis,
  };
}
export function requireLocalDecision(
  registry: Registry,
  source: Source,
  artifact: Artifact,
  decision: LocalDevelopmentDecision | undefined,
): asserts decision is LocalDevelopmentDecision {
  requireCondition(
    decision &&
      decision.schemaVersion === 1 &&
      decision.confirmation === founderConfirmation &&
      decision.professionalQualificationsClaimed === false &&
      decision.confirmationBasis.trim().length >= 12 &&
      !Number.isNaN(Date.parse(decision.confirmedAt)),
    'EXPLICIT_FOUNDER_CONFIRMATION_REQUIRED',
  );
  const scope = {
    actorId: decision.actorId,
    policySha256: localPolicySha256,
    registrySha256: registryDigest(registry),
    sourceId: source.id,
    datasetVersion: artifact.datasetVersion,
    artifactSha256: artifact.sha256,
    synthetic: source.synthetic,
  };
  requireCondition(
    decision.id === sha256(stableJson(scope)) &&
      decision.policySha256 === localPolicySha256 &&
      decision.registrySha256 === scope.registrySha256 &&
      decision.sourceId === source.id &&
      decision.datasetVersion === artifact.datasetVersion &&
      decision.artifactSha256 === artifact.sha256 &&
      decision.synthetic === source.synthetic,
    'LOCAL_DECISION_SCOPE_MISMATCH',
  );
  requireCondition(
    !['SUSPENDED', 'REJECTED'].includes(source.state),
    'LOCAL_SOURCE_SUSPENDED',
  );
  if (source.synthetic) {
    requireCondition(
      source.category === 'fixture' &&
        source.id.startsWith('fixture-') &&
        decision.actorRole === 'synthetic-test-actor' &&
        decision.actorId === 'fixture-founder-not-a-real-person',
      'INVALID_LOCAL_SYNTHETIC_DECISION',
    );
    return;
  }
  requireCondition(
    source.id === 'tanzil-quran' &&
      source.category === 'quran' &&
      artifact.datasetVersion === '1.1' &&
      artifact.sha256 ===
        '7f30c647331a61100ebf24a80507dc0fcdd9f2df97f1312b5b2dfcb982a7f326' &&
      artifact.upstreamFiles?.some(
        (f) =>
          f.file === 'quran-data.xml' &&
          f.sha256 ===
            '8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a',
      ),
    'SOURCE_NOT_ELIGIBLE_FOR_LOCAL_DEVELOPMENT',
  );
  requireCondition(
    decision.actorRole === 'founder' && decision.actorId === 'project-founder',
    'FOUNDER_ROLE_REQUIRED',
  );
  requireCondition(
    permissionAllows(source, 'storage') &&
      source.licenseIdentifier === 'CC-BY-3.0' &&
      source.licenseUrl === 'https://tanzil.net/docs/Text_License' &&
      source.attribution === localPolicy.attribution &&
      artifact.notices.some(
        (n) =>
          n.sha256 ===
          '72493509d507314f60c018fd33aa57d9064a0de42be8926745e4953f59925c62',
      ) &&
      artifact.notices.length >= 2,
    'LOCAL_STORAGE_PERMISSION_OR_ATTRIBUTION_UNRESOLVED',
  );
}
