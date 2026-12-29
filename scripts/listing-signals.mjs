// Screening signals only. Never change catalog facts based on a keyword match.
export function listingSignals(html, panel, offer) {
  const text = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/\s+/g, ' ')
  const notes = []
  const checks = [
    ['LC-MS', /\blc[\s/-]*ms\b/i, panel.assay?.totalT === 'lc-ms' || panel.assay?.estradiol === 'sensitive-lc-ms'],
    ['equilibrium dialysis', /equilibrium dialysis/i, panel.assay?.freeT === 'equilibrium-dialysis'],
    ['calculated free testosterone', /calculat\w*.{0,80}free testosterone|free testosterone.{0,80}calculat/i, panel.assay?.freeT === 'calculated'],
  ]
  for (const [name, pattern, expected] of checks) {
    if (expected && !pattern.test(text)) notes.push('Recheck missing method disclosure: ' + name)
    if (!expected && pattern.test(text) && panel.markers.some(id => ['total-t', 'free-t', 'estradiol'].includes(id)))
      notes.push('Review possible new method disclosure: ' + name)
  }
  if (/\b(?:product|panel|test|kit) (?:has been |is )?(?:discontinued|no longer available)\b/i.test(text))
    notes.push('Possible discontinued product. Verify the listing.')
  if (!offer.outOfStock && !['everlywell', 'ulta'].includes(panel.providerId) && /\b(?:out of stock|sold out)\b/i.test(text))
    notes.push('Check stock against the seller listing')
  for (const match of text.matchAll(/\$(\d+(?:\.\d{1,2})?)\s+(?:required |mandatory )?(?:physician|provider|blood draw|collection|venipuncture)(?: service| review)? fee\b/gi)) {
    if (Number(match[1]) !== offer.mandatoryFees) notes.push('Recheck required fee: ' + match[0])
  }
  return [...new Set(notes)]
}

export function containsPrice(html, price) {
  return Array.from(html.matchAll(/\$\s*(\d[\d,]*(?:\.\d+)?)/g))
    .some(match => Number(match[1].replaceAll(',', '')) === price)
}
