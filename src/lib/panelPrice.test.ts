import { expect, it } from 'vitest'
import { analyzePanelForConcern } from './completeness'
import { panelPriceLabel, panelTotalUsd } from './panelPrice'

it.each([
  [69, 6, 75],
  [250, 0, 250],
  [0, 0, 0],
  [139, null, null],
  [null, 0, null],
] as const)('handles price %s with additional fees %s', (priceUsd, requiredFeeUsd, expected) => {
  const panel = { priceUsd, requiredFeeUsd, markers: ['fsh'] }
  expect(panelTotalUsd(panel)).toBe(expected)
  const concern = { coreMarkers: ['fsh'], supportingMarkers: [] }
  expect(analyzePanelForConcern(panel, concern).costPerRelevantMarker).toBe(expected)
  if (expected !== null) expect(panelPriceLabel(panel)).toBe(`$${expected}`)
})
