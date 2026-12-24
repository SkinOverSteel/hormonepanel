import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { effectiveCost, displayTotal, getOffer, offerUrl, offers } from '../data/offers'
import { getPanel } from '../data/panels'
import { markerSchema, ranges } from '../data/ranges'
import { frontmatter, isFresh, parseContent } from '../lib/content'

describe('clinical catalog', () => {
  it('adds the required fee to the displayed amount', () => {
    const offer = getOffer('quest-total-t')
    expect(offer.mandatoryFees).toBeGreaterThan(0)
    expect(getPanel(offer.id).effectiveCost()).toBe(offer.price! + offer.mandatoryFees!)
    expect(displayTotal(offer)).toBe('$' + effectiveCost(offer))
  })
  it('distinguishes an undisclosed fee from a verified zero', () => {
    const included = getOffer('marek-base')
    expect(effectiveCost(included)).toBe(included.price)
    for (const offer of offers.filter((o) => o.mandatoryFees === null || o.price === null)) {
      expect(effectiveCost(offer)).toBeNull()
      expect(displayTotal(offer)).toBe('unknown')
    }
    expect(() => getPanel(included.id).effectiveCost('quest-total-t')).toThrow()
  })
  it('preserves seller parameters and replaces old campaign attribution', () => {
    const offer = getOffer('quest-total-t')
    const url = new URL(
      offerUrl({ ...offer, url: offer.url + '?ref=directory&utm_content=old#details' }, 'home'),
    )
    expect([...url.searchParams]).toEqual([
      ['ref', 'directory'],
      ['utm_content', 'home'],
      ['utm_source', 'hp'],
    ])
    expect(url.hash).toBe('#details')
  })
  it('does not accept unsourced intervals', () => {
    expect(markerSchema.safeParse({ ...ranges[0], refLow: 0, refHigh: 1, source: null }).success).toBe(
      false,
    )
  })
})

describe('MDX publication gates', () => {
  const raw = readFileSync('content/home/index.mdx', 'utf8').replace(/^stage: .*\n/m, '').replace(/^reviewer: .*$/m, 'reviewer: null')
  it('requires a named, registered reviewer outside drafts', () => {
    expect(frontmatter.safeParse(parseContent(raw, true).data).success).toBe(false)
    expect(() => parseContent(raw)).toThrow(/reviewer/)
  })
  it('rejects malformed YAML, unknown IDs, missing decisions, CTAs and insufficient links', () => {
    for (const invalid of [
      'no header',
      raw.replace('title:', 'title: ['),
      raw.replace('decision:', 'other:'),
      raw + getOffer('quest-total-t').partner,
      raw + displayTotal(getOffer('quest-total-t')),
      raw.replace('cta:', 'other:'),
      raw.replace('quest-total-t', 'nonexistent'),
      raw.replace('/tools/timing-prep', '/methodology'),
      raw.replace('total-t, shbg', 'unknown, shbg'),
      raw.replace(/^lastVerified:.+$/m, 'lastVerified: 2000-01-01'),
    ])
      expect(() => parseContent(invalid, true)).toThrow()
  })
  it('treats 90 UTC days as inclusive and rejects future dates', () => {
    const today = Date.parse('2026-04-01T23:59:00Z')
    expect(isFresh('2026-01-01', today)).toBe(true)
    expect(isFresh('2025-12-31', today)).toBe(false)
    expect(isFresh('2026-04-02', today)).toBe(false)
  })
})
