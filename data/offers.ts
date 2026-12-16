import { z } from 'zod'
import { PANELS as listings } from './listings'
import { PROVIDERS, isProviderListing } from './providers'

// Only explicitly documented exclusions, from each product's listing notes.
// TODO: Confirm any remaining restrictions with each seller. Null means unknown.
const exclusions: Record<string, string[]> = {
  'quest-total-t': ['AZ', 'HI', 'PR'],
  'quest-menopause': ['AZ', 'HI', 'PR'],
  'marek-comprehensive': ['NY', 'NJ', 'RI', 'HI'],
  'everlywell-mens-health': ['NY'],
}

const money = z.number().nonnegative().multipleOf(0.01).nullable()
export const offerSchema = z.strictObject({
  id: z.string().min(1),
  partner: z.string().min(1),
  url: z.url({ protocol: /^https$/ }),
  price: money,
  mandatoryFees: money,
  states: z.object({ unavailable: z.array(z.string().regex(/^[A-Z]{2}$/)) }).nullable(),
  lastVerified: z.iso.date(),
  affiliate: z.boolean(),
})
export type Offer = z.infer<typeof offerSchema>

export const offers = listings.map((row) => {
  if (!isProviderListing(row.providerId, row.sourceUrl)) throw Error('Invalid seller URL for ' + row.id)
  const unavailable = exclusions[row.id]
  return offerSchema.parse({
    id: row.id,
    partner: PROVIDERS[row.providerId].name,
    url: row.sourceUrl,
    price: row.priceUsd,
    // TODO: Confirm Labcorp draw fees and Everlywell prices and fees.
    mandatoryFees: row.requiredFeeUsd,
    states: unavailable ? { unavailable } : null,
    lastVerified: row.lastVerified,
    affiliate: row.affiliate,
  })
})

export function getOffer(id: string) {
  const item = offers.find((o) => o.id === id)
  if (!item) throw Error('Unknown offer ' + id)
  return item
}

export function effectiveCost({ price, mandatoryFees }: Pick<Offer, 'price' | 'mandatoryFees'>) {
  if (price === null || mandatoryFees === null) return null
  return (Math.round(price * 100) + Math.round(mandatoryFees * 100)) / 100
}

export function displayTotal(offer: Offer) {
  const total = effectiveCost(offer)
  return total === null
    ? '—'
    : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      }).format(total)
}

export function offerUrl(offer: Offer, pageSlug: string) {
  const target = new URL(offer.url)
  target.searchParams.set('utm_source', 'hp')
  target.searchParams.set('utm_content', pageSlug)
  return target.href
}
