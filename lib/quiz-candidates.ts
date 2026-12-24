import { bundles } from './catalog'
import { getOffer } from '../data/offers'
import { catalogListings } from '../data/listings'
import type { Candidate } from './quiz'

export function bundleCandidates(): Candidate[] {
  return bundles
    .filter((p) => !getOffer(p.id).outOfStock)
    .map((panel) => {
      const offer = getOffer(panel.id)
      return {
        id: panel.id,
        markers: panel.calculationFor ? [...panel.markerIds, panel.calculationFor] : panel.markerIds,
        home: catalogListings.find((p) => p.id === panel.id)!.collection.startsWith('at-home'),
        priced: panel.effectiveCost() !== null,
        excluded: offer.states?.kind === 'excluded' ? offer.states.regions : [],
        travel: offer.states?.kind === 'travel' ? offer.states.regions : [],
      }
    })
}
