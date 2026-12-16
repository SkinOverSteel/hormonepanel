import { z } from 'zod'
import { catalogListings as listings } from './listings'
import { PROVIDERS, isProviderListing } from './providers'

// A seller exclusion follows the resident. Collection limits can allow travel.
export const locationSources = {
  ulta: 'https://www.ultalabtests.com/how-it-works',
  quest: 'https://www.questhealth.com/help-center.html',
  labcorp:
    'https://support.ondemand.labcorp.com/hc/en-us/articles/360044223353-Where-do-I-go-for-testing',
}
const labcorpTravel = ['HI', 'ME', 'ND']
const exclusions: Record<string, string[]> = {
  'ulta-homa-inputs': ['HI', 'NY', 'NJ', 'RI'],
  'quest-total-t': ['AZ', 'HI', 'PR'],
  'quest-menopause': ['AZ', 'HI', 'PR'],
  'marek-base': ['NY', 'NJ', 'RI', 'HI'],
  'marek-comprehensive': ['NY', 'NJ', 'RI', 'HI'],
  'everlywell-womens-health': ['NY'],
  'everlywell-womens-fertility': ['NY'],
  'everlywell-testosterone': ['NY'],
  'everlywell-mens-health': ['NY'],
}

// Seller Product/Offer metadata. The legacy catalog cannot display partial quotes.
const kitQuotes: Record<string, number> = {
  'everlywell-mens-health': 249,
  'everlywell-womens-health': 249,
  'everlywell-womens-fertility': 149,
  'everlywell-testosterone': 69,
}
export const feeSources = {
  ulta: 'https://www.ultalabtests.com/faq',
  collection:
    'https://support.ondemand.labcorp.com/hc/en-us/articles/360043703614-Are-there-any-additional-fees-at-the-lab',
  ordering:
    'https://support.ondemand.labcorp.com/hc/en-us/articles/360044203813-How-do-I-get-a-physician-order-for-testing',
}

const regions = z.array(z.string().regex(/^[A-Z]{2}$/)).nonempty()
const money = z.number().nonnegative().multipleOf(0.01).nullable()
export const offerSchema = z.strictObject({
  id: z.string().min(1),
  partner: z.string().min(1),
  url: z.url({ protocol: /^https$/ }),
  price: money,
  mandatoryFees: money,
  states: z
    .discriminatedUnion('kind', [
      z.strictObject({ kind: z.literal('excluded'), regions }),
      z.strictObject({ kind: z.literal('travel'), regions }),
    ])
    .nullable(),
  lastVerified: z.iso.date(),
  affiliate: z.boolean(),
  outOfStock: z.boolean(),
  variableDraw: z.boolean(),
})
export type Offer = z.infer<typeof offerSchema>

export const offers = listings.map((row) => {
  if (!isProviderListing(row.providerId, row.sourceUrl)) throw Error('Invalid seller URL for ' + row.id)
  const unavailable = exclusions[row.id]
  return offerSchema.parse({
    id: row.id,
    partner: PROVIDERS[row.providerId].name,
    url: row.sourceUrl,
    price: row.priceUsd ?? kitQuotes[row.id] ?? null,
    outOfStock: row.id === 'everlywell-womens-fertility',
    // TODO: Confirm mandatory provider fees for the four home kits.
    mandatoryFees: row.requiredFeeUsd,
    variableDraw: row.variableDraw ?? false,
    states: unavailable
      ? { kind: 'excluded', regions: unavailable }
      : row.providerId === 'labcorp' && row.collection === 'lab blood draw'
        ? { kind: 'travel', regions: labcorpTravel }
        : null,
    lastVerified: row.lastVerified,
    affiliate: row.affiliate,
  })
})

export function getOffer(id: string) {
  const item = offers.find((o) => o.id === id)
  if (!item) throw Error('Unknown offer ' + id)
  return item
}

export { effectiveCost, displayTotal } from '../lib/money'

export function offerUrl(offer: Offer, pageSlug: string) {
  const target = new URL(offer.url)
  target.searchParams.set('utm_source', 'hp')
  target.searchParams.set('utm_content', pageSlug)
  return target.href
}
