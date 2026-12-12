export const sourceStates = [
  'CANDIDATE',
  'LICENSE_PENDING',
  'LICENSE_VERIFIED',
  'CONTENT_REVIEW_PENDING',
  'APPROVED_FOR_INGESTION',
  'APPROVED_FOR_PUBLICATION',
  'REJECTED',
  'SUSPENDED',
] as const;
export type SourceState = (typeof sourceStates)[number];
export const reviewStates = [
  'DRAFT',
  'TECHNICAL_VALIDATION',
  'SOURCE_VERIFICATION',
  'LICENSE_VERIFICATION',
  'SCHOLARLY_REVIEW',
  'EDITORIAL_REVIEW',
  'PUBLICATION_APPROVAL',
  'PUBLISHED',
  'CORRECTION_REQUIRED',
  'WITHDRAWN',
] as const;
export type ReviewState = (typeof reviewStates)[number];
export type Gate =
  | 'license'
  | 'source'
  | 'technical'
  | 'scholarly'
  | 'editorial'
  | 'publication';
export type Role =
  | 'license_reviewer'
  | 'source_verifier'
  | 'technical_reviewer'
  | 'scholarly_reviewer'
  | 'editorial_reviewer'
  | 'publisher';
export type Kind =
  'surah' | 'ayah' | 'translation' | 'hadith' | 'tafsir' | 'education';
export type Language = 'ar' | 'en';
export type PermissionName =
  | 'storage'
  | 'redistribution'
  | 'modification'
  | 'normalization'
  | 'retrieval'
  | 'ai'
  | 'training';
export interface Permission {
  status: 'ALLOWED' | 'DENIED' | 'UNKNOWN';
  evidenceIds: string[];
  conditions: string[];
}
export interface Decision {
  actorId: string;
  evidenceIds: string[];
  date: string;
  artifactSha256: string;
}
export interface Evidence {
  id: string;
  kind: 'observation' | Gate;
  url: string | null;
  checkedAt: string;
  checkedBy: string;
  summary: string;
  sourceId: string;
  artifactSha256: string | null;
  recordSha256: string | null;
}
export interface Reviewer {
  id: string;
  displayName: string;
  roles: Role[];
  qualificationEvidenceIds: string[];
}
export interface QuranProfile {
  numbering: string;
  script: string;
  coverage: 'complete' | 'partial';
  expectedSurahs: number;
  expectedAyahs: number;
  surahAyahCounts: number[];
  evidenceIds: string[];
  surahs: {
    number: number;
    arabicName: string;
    transliteration: string | null;
    englishName: string | null;
  }[];
}
export interface Artifact {
  datasetVersion: string;
  sha256: string;
  byteLength: number;
  format: 'falah-json-v1' | 'tanzil-pipe-v1';
  officialUrl: string;
  acquiredAt: string;
  expectedRecords: number;
  profile: QuranProfile | null;
  notices: { file: string; sha256: string }[];
  /** Original provider files supporting a derived envelope; each is pinned and archived. */
  upstreamFiles?: { file: string; sha256: string; byteLength: number }[];
}
export interface Source {
  id: string;
  title: string;
  arabicTitle: string | null;
  institution: string;
  author: string | null;
  publisher: string | null;
  edition: string | null;
  language: Language[];
  category:
    'quran' | 'translation' | 'hadith' | 'tafsir' | 'education' | 'fixture';
  officialWebsite: string;
  datasetLocation: string | null;
  licenseIdentifier: string | null;
  licenseUrl: string | null;
  attribution: string | null;
  permissions: Record<PermissionName, Permission>;
  dateChecked: string;
  datasetVersion: string | null;
  provenance: string;
  state: SourceState;
  reviews: Partial<Record<Gate, Decision>>;
  reviewNotes: string[];
  limitations: string[];
  evidenceIds: string[];
  artifacts: Artifact[];
  synthetic: boolean;
}
export interface Topic {
  id: string;
  labels: Record<Language, string>;
  descriptions: Record<Language, string>;
  parent: string | null;
  related: string[];
  aliases: Record<Language, string[]>;
}
export interface Registry {
  schemaVersion: 1;
  sources: Source[];
  evidence: Evidence[];
  reviewers: Reviewer[];
  topics: Topic[];
}
export interface Citation {
  id: string;
  kind: Kind;
  sourceId: string;
  datasetVersion: string;
  recordId: string;
  recordVersion: string;
  locator: Record<string, string | number>;
  exactExcerpt: string | null;
  component?: 'hadith' | 'translation' | 'explanation' | 'benefit';
  benefitOrdinal?: number;
}
interface Base {
  id: string;
  sourceId: string;
  datasetVersion: string;
  version: string;
  language: Language;
  canonicalSha256: string;
  topics: string[];
  citations: Citation[];
}
export interface Surah extends Base {
  kind: 'surah';
  surahNumber: number;
  arabicName: string;
  transliteration: string | null;
  englishName: string | null;
  ayahCount: number;
  numbering: string;
}
export interface Ayah extends Base {
  kind: 'ayah';
  surahNumber: number;
  ayahNumber: number;
  exactArabicText: string;
  script: string;
  numbering: string;
}
export interface Translation extends Base {
  kind: 'translation';
  ayahId: string;
  ayahVersion: string;
  translatedText: string;
  /** Exact source-supplied notes; absence is distinct from a supplied empty string. */
  footnotes?: string;
  sourceReference?: {
    key: string;
    recordId: string;
    surahNumber: number;
    ayahNumber: number;
    rawDatasetSha256: string;
    metadataSha256: string;
  };
  translator: string;
  edition: string;
  licenseIdentifier: string;
}
export interface Hadith extends Base {
  kind: 'hadith';
  collection: string | null;
  book: string | null;
  chapter: string | null;
  sourceNumber: string | null;
  alternativeReferences: {
    scheme: string;
    reference: string;
    sourceId: string;
  }[];
  arabicText: string | null;
  englishTranslation: string | null;
  narrator: string | null;
  edition: string | null;
  gradings: {
    grade: string;
    authority: string | null;
    sourceId: string;
    reference: string | null;
    notes: string | null;
    language?: Language;
    classification?:
      | 'sahih'
      | 'hasan'
      | 'weak'
      | 'fabricated'
      | 'disputed'
      | 'other'
      | 'unspecified';
    classificationReference?: string | null;
  }[];
  sourceContent?: {
    namespace: string;
    providerId: string;
    sourceUrl: string;
    originalHadith: { recordId: string; version: string } | null;
    translator: string | null;
    publisher: string | null;
    attribution: string | null;
    explanation: {
      exactText: string;
      authority: string | null;
      sourceUrl: string;
    } | null;
    benefits: { ordinal: number; exactText: string; sourceUrl: string }[];
    categoryIds: string[];
    relatedReferences: { providerId: string; sourceUrl: string }[];
    /** Unchanged provider columns; not interpreted as publisher, narrator or grade authority. */
    providerFields?: Record<string, string | number | null>;
  };
}
export interface HadithCategory {
  id: string;
  parentId: string | null;
  language: Language;
  exactTitle: string;
  sourceId: string;
  datasetVersion: string;
  sourceUrl: string;
}
export interface Tafsir extends Base {
  kind: 'tafsir';
  startAyahId: string;
  startAyahVersion: string;
  endAyahId: string;
  endAyahVersion: string;
  workTitle: string;
  author: string;
  publisher: string;
  edition: string;
  originalExcerpt: string;
  pageReference: string;
  licenseIdentifier: string;
  editorialNotes: string[];
}
export interface Education extends Base {
  kind: 'education';
  title: string;
  category: string;
  audience: (
    'non-muslim' | 'new-muslim' | 'beginning' | 'returning' | 'general'
  )[];
  difficulty: 'introductory' | 'intermediate' | 'advanced';
  summary: string;
  mainContent: string;
  learningObjectives: string[];
  relatedQuran: string[];
  relatedHadith: string[];
  author: string;
  reviewer: string | null;
  reviewDate: string | null;
  revisionHistory: {
    version: string;
    date: string;
    reason: string;
    previousRecordId: string | null;
  }[];
  relatedContent: string[];
}
export type KnowledgeRecord =
  Surah | Ayah | Translation | Hadith | Tafsir | Education;
export interface Dataset {
  schemaVersion: 1;
  sourceId: string;
  datasetVersion: string;
  synthetic: boolean;
  records: KnowledgeRecord[];
  hadithCategories?: HadithCategory[];
}
export interface StoredRecord {
  record: KnowledgeRecord;
  hash: string;
  state: ReviewState;
  riskFlags: string[];
  importId: string;
}
export interface ImportReport {
  importId: string;
  sourceId: string;
  datasetVersion: string;
  rawSha256: string;
  format: Artifact['format'];
  synthetic: boolean;
  counts: Record<Kind, number>;
  recordCount: number;
  coverage: 'complete' | 'partial' | 'not-applicable';
  checks: string[];
  classification?: 'LOCAL_DEVELOPMENT';
  localDecisionId?: string;
  upstreamArtifacts?: {
    file: string;
    rawFile: string;
    sha256: string;
    byteLength: number;
  }[];
}
