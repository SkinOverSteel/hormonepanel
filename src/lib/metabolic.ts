// Metabolic context math: HOMA-IR and the triglyceride-to-HDL ratio.
//
// Both are simple, transparent surrogates that summarize fasting labs. They are
// educational context, NOT diagnostic tests — cutoffs vary by population and
// assay, so this module deliberately returns the number plus a neutral,
// non-prescriptive band label rather than a "normal / abnormal" verdict.
// See /methodology and /tools/metabolic-context.

// ── HOMA-IR ──────────────────────────────────────────────────────────────────
// Original Matthews (1985) formula, conventional (mg/dL) units:
//   HOMA-IR = (fasting glucose [mg/dL] × fasting insulin [µIU/mL]) / 405
// SI variant uses glucose in mmol/L and divides by 22.5. We compute from
// conventional units; callers convert mmol/L → mg/dL first.

const HOMA_DIVISOR_MGDL = 405
export const MMOLL_TO_MGDL_GLUCOSE = 18.0182 // 1 mmol/L glucose ≈ 18.02 mg/dL

export interface HomaInput {
  fastingGlucoseMgdl: number
  fastingInsulinUiuMl: number
}

export function calcHomaIr({ fastingGlucoseMgdl, fastingInsulinUiuMl }: HomaInput): number {
  if (fastingGlucoseMgdl <= 0 || fastingInsulinUiuMl <= 0) return 0
  return (fastingGlucoseMgdl * fastingInsulinUiuMl) / HOMA_DIVISOR_MGDL
}

export function mmollToMgdlGlucose(mmoll: number): number {
  return mmoll * MMOLL_TO_MGDL_GLUCOSE
}

// Neutral descriptive bands. These are widely-cited reference points, not a
// diagnosis and not population-specific cutoffs. Wording stays non-prescriptive.
export interface MetabolicBand {
  label: string
  note: string
}

export function homaBand(homa: number): MetabolicBand {
  if (homa <= 0) return { label: '—', note: 'Enter fasting glucose and insulin to estimate.' }
  if (homa < 1.0)
    return { label: 'Insulin-sensitive range', note: 'Commonly cited as an insulin-sensitive result.' }
  if (homa < 2.0)
    return { label: 'Typical range', note: 'Within a commonly-cited everyday range for many adults.' }
  if (homa < 2.9)
    return {
      label: 'Borderline range',
      note: 'Some references flag values around here as early insulin resistance. Context-dependent.',
    }
  return {
    label: 'Elevated range',
    note: 'Often cited as suggestive of insulin resistance, but cutoffs vary — discuss with a clinician.',
  }
}

// ── Triglyceride : HDL ratio ─────────────────────────────────────────────────
// A low-cost surrogate associated with insulin resistance in several studies.
// It is NOT a standardized clinical test and varies by ancestry; we present it
// as context only. Both inputs in mg/dL (US convention). For mmol/L, convert
// first: TG mmol/L × 88.57, HDL mmol/L × 38.67.

export const MMOLL_TO_MGDL_TG = 88.57
export const MMOLL_TO_MGDL_CHOL = 38.67

export function tgHdlRatio(triglyceridesMgdl: number, hdlMgdl: number): number {
  if (triglyceridesMgdl <= 0 || hdlMgdl <= 0) return 0
  return triglyceridesMgdl / hdlMgdl
}

export function tgHdlBand(ratio: number): MetabolicBand {
  if (ratio <= 0) return { label: '—', note: 'Enter triglycerides and HDL to estimate.' }
  if (ratio < 2.0)
    return { label: 'Favorable range', note: 'Lower ratios are commonly cited as favorable.' }
  if (ratio < 3.0)
    return { label: 'Intermediate range', note: 'A middle band in commonly-cited references.' }
  return {
    label: 'Higher range',
    note: 'Higher ratios are often cited alongside insulin resistance, but this is context, not a test result.',
  }
}
