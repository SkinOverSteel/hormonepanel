import type { Panel } from '../src/data/types'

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

type Listing = Pick<Panel, 'id' | 'providerId' | 'collection'>

export function restrictions(row: Listing) {
  const excluded = exclusions[row.id]
  if (excluded) return { kind: 'excluded' as const, regions: excluded }
  if (row.providerId === 'labcorp' && row.collection === 'lab blood draw')
    return { kind: 'travel' as const, regions: labcorpTravel }
  return null
}

const outOfStock = new Set(['everlywell-womens-fertility', 'quest-total-t', 'quest-menopause'])

export function stock(id: string): 'out' | 'discontinued' | 'unconfirmed' {
  return outOfStock.has(id) ? 'out' : 'unconfirmed'
}

export const regions = ('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY').split(' ')

export function availability(row: Listing, region: string) {
  const rule = restrictions(row)
  if (rule?.regions.includes(region)) return rule.kind
  return stock(row.id)
}
