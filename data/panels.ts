import { catalogListings as listings } from './listings'
import { effectiveCost, getOffer } from './offers'
import { getMarker } from './ranges'

export type Panel = {
  id: string
  name: string
  calculationFor?: string
  markerIds: string[]
  offerIds: string[]
  effectiveCost(offerId?: string): number | null
}

export const panels: Panel[] = listings.map(({ id, name, markers, calculationFor }) => {
  if (
    calculationFor === 'homa-ir' &&
    (!markers.includes('fasting-glucose') ||
      !markers.includes('fasting-insulin') ||
      markers.includes(calculationFor))
  )
    throw Error('HOMA-IR requires both fasting inputs and cannot count as an additional measurement')
  const offerIds = [getOffer(id).id]
  return {
    id,
    name,
    calculationFor,
    markerIds: markers.map((key) => getMarker(key).id),
    offerIds,
    effectiveCost(offerId = id) {
      if (!offerIds.includes(offerId)) throw Error('Offer does not belong to ' + id)
      return effectiveCost(getOffer(offerId))
    },
  }
})

export function getPanel(id: string) {
  const item = panels.find((p) => p.id === id)
  if (!item) throw Error('Unknown panel ' + id)
  return item
}
