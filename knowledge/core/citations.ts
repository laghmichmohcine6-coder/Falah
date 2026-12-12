import { validateCitation } from './records.ts';
import type { Citation, KnowledgeRecord, Source } from './types.ts';

// Safe string DTO for a future React source card. No HTML or fake verified badge.
export function citationView(
  citation: Citation,
  getRecord: (id: string, version: string) => KnowledgeRecord | undefined,
  getSource: (id: string) => Source | undefined,
) {
  validateCitation(citation, getRecord, getSource);
  const source = getSource(citation.sourceId)!;
  return {
    id: citation.id,
    sourceTitle: source.title,
    sourceArabicTitle: source.arabicTitle,
    officialUrl: source.officialWebsite,
    kind: citation.kind,
    locator: { ...citation.locator },
    datasetVersion: citation.datasetVersion,
    recordVersion: citation.recordVersion,
    exactExcerpt: citation.exactExcerpt,
    sourceState: source.state,
    ...(citation.component
      ? {
          component: citation.component,
          benefitOrdinal: citation.benefitOrdinal,
        }
      : {}),
  };
}
