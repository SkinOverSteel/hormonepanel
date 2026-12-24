import type { Panel } from '../data/types'

type PanelPrice = Pick<Panel, 'priceUsd' | 'requiredFeeUsd'>

export function panelTotalUsd({ priceUsd, requiredFeeUsd }: PanelPrice): number | null {
  if (priceUsd == null || requiredFeeUsd == null) return null
  return priceUsd + requiredFeeUsd
}

export function panelPriceLabel(panel: PanelPrice): string {
  if (panel.priceUsd === null) return 'Check seller for price'
  const total = panelTotalUsd(panel)
  return total === null ? `Total unknown · $${panel.priceUsd} list price, required fees unconfirmed` : `$${total}`
}
