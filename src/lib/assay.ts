import type { Panel } from '../data/types'

// Translates a panel's disclosed assay methods into an honest quality signal.
// This is SEPARATE from price and from the transparency ranking — it only
// reflects how a result is measured, which is where consumer panels quietly
// differ. Crucially, most panels disclose nothing, and we surface that silence
// rather than papering over it. See /methodology#assay.

export type AssayTier = 'reference' | 'mixed' | 'standard' | 'undisclosed'

export interface AssayAssessment {
  tier: AssayTier
  label: string
  strengths: string[]
  caveats: string[]
  /** Neutral, factual notes (e.g. calculated free T, which is appropriate). */
  notes: string[]
}

const TIER_LABEL: Record<AssayTier, string> = {
  reference: 'Reference-grade assays',
  mixed: 'Mixed assay quality',
  standard: 'Standard assays',
  undisclosed: 'Methods not disclosed',
}

export function assessAssay(panel: Panel): AssayAssessment {
  const a = panel.assay ?? {}
  const strengths: string[] = []
  const caveats: string[] = []
  const notes: string[] = []

  // Total testosterone
  if (a.totalT === 'lc-ms') strengths.push('Total testosterone by LC-MS (reference method)')
  else if (a.totalT === 'immunoassay')
    caveats.push('Total testosterone by immunoassay — less accurate at low/female levels')

  // Free testosterone
  if (a.freeT === 'equilibrium-dialysis')
    strengths.push('Free testosterone by equilibrium dialysis (reference method)')
  else if (a.freeT === 'direct-analog')
    caveats.push('Free testosterone by the direct/analog method — unreliable')
  else if (a.freeT === 'calculated')
    notes.push('Free testosterone is calculated from SHBG + albumin (an appropriate method)')

  // Estradiol
  if (a.estradiol === 'sensitive-lc-ms')
    strengths.push('Sensitive estradiol by LC-MS/MS (right for low/male levels)')
  else if (a.estradiol === 'standard-immunoassay')
    caveats.push('Standard estradiol immunoassay — less accurate at low/male levels')

  // Collection matrix caveat: salivary sex-hormone measurement differs from a blood draw.
  if (/saliva/i.test(panel.notes ?? '') || panel.collection === 'at-home saliva')
    caveats.push('Some markers collected by saliva — results compare differently to a blood draw')

  const disclosedAnything =
    strengths.length > 0 || caveats.length > 0 || notes.length > 0

  let tier: AssayTier
  if (!disclosedAnything) tier = 'undisclosed'
  else if (strengths.length > 0 && caveats.length > 0) tier = 'mixed'
  else if (strengths.length > 0) tier = 'reference'
  else if (caveats.length > 0) tier = 'standard'
  else tier = 'standard' // only neutral notes (e.g. calculated free T disclosed)

  return { tier, label: TIER_LABEL[tier], strengths, caveats, notes }
}
