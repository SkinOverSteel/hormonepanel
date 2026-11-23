import type { EvidenceGrade } from './types'

// ─────────────────────────────────────────────────────────────────────────────
// GLP-1-era metabolic panels — EDUCATIONAL GROUPINGS, not products.
//
// The GLP-1 wave (semaglutide, tirzepatide, and the rest) pushed a lot of people
// toward metabolic lab work for the first time. These panels group the markers
// people most often ask about into a handful of sensible, plain-language sets,
// each with a clear purpose and an honest note on what it does NOT tell you.
//
// We sell nothing and these are not "order this panel" recommendations. Whether
// to test, and whether any medication is appropriate, is a clinician decision.
// Each entry maps to marker ids defined in markers.ts.
// ─────────────────────────────────────────────────────────────────────────────

export interface MetabolicPanel {
  id: string
  name: string
  /** One-line purpose shown under the heading. */
  purpose: string
  /** The honest framing for who this is and isn't for. */
  context: string
  /** Marker ids, ordered for display. */
  markers: string[]
  /** Overall evidence posture of the grouping as a screening set. */
  grade: EvidenceGrade
  /** What this panel deliberately does not do — kept prominent on purpose. */
  limits: string
}

export const METABOLIC_PANELS: MetabolicPanel[] = [
  {
    id: 'metabolic-baseline',
    name: 'Metabolic baseline',
    purpose: 'The core, guideline-backed read on how your body is handling sugar and fats.',
    context:
      'The least-controversial place to start. Every marker here is a standard, widely-used test with a clear reference range on your report.',
    markers: ['fasting-glucose', 'hba1c', 'triglycerides', 'hdl-c'],
    grade: 'A',
    limits:
      'A baseline, not a diagnosis. Single values move with illness, sleep, and how long you fasted — and none of these say whether any medication is right for you.',
  },
  {
    id: 'insulin-resistance-context',
    name: 'Insulin-resistance context',
    purpose: 'Adds the fasting-insulin markers people ask about to spot early changes.',
    context:
      'Fasting insulin and HOMA-IR can shift before glucose or A1c do, so they are used as an early, indirect signal. They are context — not standardized screening tests.',
    markers: ['fasting-insulin', 'homa-ir', 'fasting-glucose', 'triglycerides', 'hdl-c'],
    grade: 'C',
    limits:
      'Fasting insulin is not guideline-recommended for routine screening and its assays are poorly standardized, so values are not comparable lab-to-lab. Treat HOMA-IR as a research index, not a verdict.',
  },
  {
    id: 'metabolic-hormone-crossover',
    name: 'Metabolic–hormone crossover',
    purpose: 'Where metabolic health and hormones actually meet — the bridge to the rest of this site.',
    context:
      'Insulin resistance lowers SHBG, which changes how much testosterone is free, and it sits at the center of PCOS. This grouping is why a hormone-panel site covers metabolic markers at all.',
    markers: ['fasting-glucose', 'hba1c', 'shbg', 'total-t'],
    grade: 'B',
    limits:
      'These associations are real at the population level but noisy in any one person. This grouping explains a connection; it does not diagnose a hormonal or metabolic condition.',
  },
]

export const METABOLIC_PANELS_BY_ID: Record<string, MetabolicPanel> = Object.fromEntries(
  METABOLIC_PANELS.map((p) => [p.id, p]),
)
