import { describe, expect, it } from 'vitest'
import { limitAnalyticsUrl } from './analyticsPrivacy'

describe('analytics URL privacy', () => {
  it('removes query strings and fragments from tracked URLs', () => {
    expect(limitAnalyticsUrl({ type: 'event', url: 'https://hormonepanel.com/compare?panel=labcorp-total-t#side-by-side' }))
      .toEqual({ type: 'event', url: 'https://hormonepanel.com/compare' })
  })

  it.each([
    '/tools/results-worksheet',
    '/tools/results-worksheet/?draft=example',
    'https://hormonepanel.com/tools/Results-Worksheet#main',
    '/tools/results%2dworksheet',
  ])('drops worksheet events at %s', (url) => {
    expect(limitAnalyticsUrl({ type: 'pageview', url })).toBeNull()
  })
})
