import type { Panel } from '../data/types'

export function panelPriceLabel(panel: Pick<Panel, 'priceUsd' | 'requiredFeeUsd'>): string {
  if (panel.priceUsd === null) return 'Check seller for price'
  return `$${panel.priceUsd + (panel.requiredFeeUsd ?? 0)}`
}
