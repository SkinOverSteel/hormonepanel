import type { ConcernProfile } from '../data/types'

// Pure logic behind the Panel completeness checker (see pages/tools/PanelCompleteness).
//
// "Completeness" is opinionated and documented, never a verdict on a product:
// given a concern's core/supporting marker sets and the markers a user ticked,
// it reports what's covered, what's missing, what supporting markers are present,
// and which selected markers fall outside the concern entirely ("extras").

export interface CompletenessAnalysis {
  /** Core markers for the concern that are present in the selection. */
  coreHave: string[]
  /** Core markers for the concern that are absent from the selection. */
  coreMissing: string[]
  /** Supporting markers for the concern that are present in the selection. */
  supportHave: string[]
  /** Selected markers that are neither core nor supporting for this concern. */
  extras: string[]
  /** Percent of core markers covered, 0–100, rounded. 0 when the concern has no core markers. */
  coverage: number
}

export function analyzeCompleteness(
  concern: Pick<ConcernProfile, 'coreMarkers' | 'supportingMarkers'>,
  selected: ReadonlySet<string>,
): CompletenessAnalysis {
  const coreHave = concern.coreMarkers.filter((m) => selected.has(m))
  const coreMissing = concern.coreMarkers.filter((m) => !selected.has(m))
  const supportHave = concern.supportingMarkers.filter((m) => selected.has(m))
  const extras = Array.from(selected).filter(
    (m) => !concern.coreMarkers.includes(m) && !concern.supportingMarkers.includes(m),
  )
  const coverage = concern.coreMarkers.length
    ? Math.round((coreHave.length / concern.coreMarkers.length) * 100)
    : 0
  return { coreHave, coreMissing, supportHave, extras, coverage }
}
