import { PROVIDERS } from '../data/providers'
import type { Panel } from '../data/types'
import { panelTotalUsd } from './panelPrice'

export const TRANSPARENCY_MAX = 5

export interface TransparencyCheck {
  id: 'clia' | 'price' | 'markers' | 'hsa' | 'physician'
  label: string
  met: boolean
}

export interface TransparencyScore {
  score: number
  max: number
  checks: TransparencyCheck[]
}

type ScorePanel = Pick<
  Panel,
  'cliaLab' | 'priceUsd' | 'requiredFeeUsd' | 'markers' | 'hsaFsaEligible' | 'physicianReview'
>

// One point per published, checkable criterion. Affiliate payout is never a check.
export function transparencyScore(panel: ScorePanel): TransparencyScore {
  const checks: TransparencyCheck[] = [
    { id: 'clia', label: 'Runs in a CLIA-certified lab', met: panel.cliaLab },
    {
      id: 'price',
      label: 'Regular price and required testing fees confirmed',
      met: panelTotalUsd(panel) !== null,
    },
    {
      id: 'markers',
      label: 'Discloses a detailed marker list',
      met: panel.markers.length >= 5,
    },
    {
      id: 'hsa',
      label: 'Clear HSA/FSA eligibility',
      met: panel.hsaFsaEligible !== 'varies',
    },
    { id: 'physician', label: 'Includes physician review', met: panel.physicianReview },
  ]
  return {
    score: checks.filter((check) => check.met).length,
    max: TRANSPARENCY_MAX,
    checks,
  }
}

export function compareTransparencyTies(
  a: Pick<Panel, 'providerId' | 'name'>,
  b: Pick<Panel, 'providerId' | 'name'>,
): number {
  return (
    PROVIDERS[a.providerId].name.localeCompare(PROVIDERS[b.providerId].name) ||
    a.name.localeCompare(b.name)
  )
}

export function formatTransparencyScore(score: number, max = TRANSPARENCY_MAX): string {
  return `${score} of ${max}`
}
