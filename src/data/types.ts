import type { ProviderId } from './providers'
import type { SourceId } from './sources'

// Shared domain types for hormonepanel.
//
// Evidence grading is deliberately coarse and transparent. It describes how
// well-supported a *claim* or a *marker's clinical usefulness* is — not how
// much we like a product. See /methodology for the full rubric.

export type EvidenceGrade = 'A' | 'B' | 'C' | 'D'

export interface GradeMeta {
  grade: EvidenceGrade
  label: string
  blurb: string
}

export const GRADE_META: Record<EvidenceGrade, GradeMeta> = {
  A: {
    grade: 'A',
    label: 'Strong',
    blurb:
      'Consistent, high-quality evidence and broad clinical-guideline agreement. Well supported for most people. Your situation may differ.',
  },
  B: {
    grade: 'B',
    label: 'Moderate',
    blurb:
      'Generally supported by guidelines or good studies, but with meaningful caveats or variation in practice.',
  },
  C: {
    grade: 'C',
    label: 'Limited',
    blurb:
      'Mixed, preliminary, or indirect evidence. Reasonable to consider, but hold it loosely.',
  },
  D: {
    grade: 'D',
    label: 'Marketing claim',
    blurb:
      'Commonly promoted but weakly supported for the general population. Treat with skepticism.',
  },
}

export type Sex = 'male' | 'female' | 'any'

export interface Marker {
  id: string
  name: string
  short: string
  aka?: string[]
  // One-line plain-language summary of what it measures.
  measures: string
  // Why someone might test it, in context.
  why: string
  // Honest note on interpretation pitfalls.
  caveat: string
  grade?: EvidenceGrade
  // Rough relevance so the completeness checker can reason about panels.
  relevantFor: Sex
  // Grouping for display.
  group: 'androgens' | 'estrogens' | 'pituitary' | 'thyroid' | 'adrenal' | 'binding' | 'metabolic'
  // Typical adult reference range text (illustrative, lab-dependent).
  typicalRange?: string
  units?: string
}

export type CollectionMethod =
  | 'at-home finger-stick'
  | 'at-home finger-stick and saliva'
  | 'at-home saliva'
  | 'lab blood draw'
  | 'lab draw or at-home'

// Assay methods, from strongest (reference-grade) to weakest, where the seller
// discloses them. Most consumer panels do NOT disclose method — that silence is
// itself informative, so we model it explicitly rather than guessing.
export type TotalTMethod = 'lc-ms' | 'immunoassay' | 'undisclosed'
export type FreeTMethod = 'equilibrium-dialysis' | 'calculated' | 'direct-analog' | 'not-included' | 'undisclosed'
export type EstradiolMethod = 'sensitive-lc-ms' | 'standard-immunoassay' | 'not-included' | 'undisclosed'

export interface AssayInfo {
  totalT?: TotalTMethod
  freeT?: FreeTMethod
  estradiol?: EstradiolMethod
}

export interface Panel {
  id: string
  providerId: ProviderId
  name: string
  // Marker ids included (best-effort from the seller's own listing).
  markers: string[]
  collection: CollectionMethod
  // Price as listed by the seller, in USD. Null when it varies / unpublished.
  priceUsd: number | null
  // Additional required testing fees for the standard collection option. Null if unconfirmed.
  requiredFeeUsd: number | null
  // What was confirmed about mandatory fees, or why the amount remains unknown.
  feeNote: string
  // Date the mandatory fee was confirmed. Null when the fee is still unknown.
  feeVerified: string | null
  priceNote?: string
  turnaround: string
  physicianReview: boolean
  hsaFsaEligible: 'yes' | 'no' | 'varies'
  cliaLab: boolean
  // What concern(s) the seller markets this toward.
  marketedFor: string[]
  affiliate: boolean
  // The seller's own product page.
  sourceUrl: string
  // When we last checked the listing.
  lastVerified: string
  // Assay methods where the seller discloses them (drives the assay-quality signal).
  assay?: AssayInfo
  notes?: string
  // Seller-published marker count when the listing states one. Use a number, or
  // a label such as "80+" when the seller publishes an open-ended count.
  publishedMarkerCount?: number | string
}

export interface ConcernProfile {
  id: string
  label: string
  description: string
  sex: Sex
  // Markers we consider core vs. supporting for this concern, with rationale
  // graded. This drives the completeness checker.
  coreMarkers: string[]
  supportingMarkers: string[]
}

export interface Article {
  slug: string
  title: string
  entryPoint: string // the situational "I am here" framing
  summary: string
  grade: EvidenceGrade
  readMinutes: number
  updated: string
  // Rendered as simple structured blocks (see ArticleBody).
  body: ArticleBlock[]
  relatedMarkers?: string[]
}

export type ArticleBlock = (
  | { type: 'p'; text: string }
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; tone: 'note' | 'caution' | 'key'; text: string }
  | { type: 'grade'; grade: EvidenceGrade; claim: string }
) & { sources?: SourceId[] }
