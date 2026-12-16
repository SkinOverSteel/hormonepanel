export const PROVIDERS = {
  ulta: { name: 'Ulta Lab Tests', domain: 'ultalabtests.com' },
  quest: { name: 'Quest Health', domain: 'questhealth.com' },
  labcorp: { name: 'Labcorp OnDemand', domain: 'ondemand.labcorp.com' },
  everlywell: { name: 'Everlywell', domain: 'everlywell.com' },
  marek: { name: 'Marek Diagnostics', domain: 'marekdiagnostics.com' },
} as const

export type ProviderId = keyof typeof PROVIDERS

export function isProviderListing(providerId: ProviderId, sourceUrl: string): boolean {
  try {
    const url = new URL(sourceUrl)
    const domain = PROVIDERS[providerId].domain
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      url.pathname !== '/' && (url.hostname === domain || url.hostname === 'www.' + domain)
  } catch {
    return false
  }
}

// The original guide uses these short forms in running text.
export const editorialNames = { labcorp: 'Labcorp', marek: 'Marek' } as const
