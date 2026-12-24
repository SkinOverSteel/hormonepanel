#!/usr/bin/env node
/**
 * Price, stock and staleness checks against the catalog. Never updates verification dates.
 *
 * Usage:
 *   node scripts/check-panel-drift.mjs [--max-age-days=30] [--json] [--strict] [--skip-network]
 */

import { buildSync } from 'esbuild'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

const args = process.argv.slice(2)
const jsonMode = args.includes('--json')
const strictMode = args.includes('--strict')
const skipNetwork = args.includes('--skip-network')
const maxAgeArg = args.find((a) => a.startsWith('--max-age-days='))
const maxAgeDays = maxAgeArg ? Number(maxAgeArg.split('=')[1]) : 30

function loadPanels() {
  const result = buildSync({
    stdin: {
      contents: "export { catalogListings as PANELS } from '../../data/listings'; export { PROVIDERS } from './providers'; export { getOffer } from '../../data/offers'",
      resolveDir: path.join(rootDir, 'src/data'),
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  })
  const code = result.outputFiles[0].text
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`
  return import(dataUrl)
}

function daysSince(dateStr) {
  const then = new Date(`${dateStr}T00:00:00Z`)
  if (Number.isNaN(then.getTime())) return null
  return Math.floor((Date.now() - then.getTime()) / (1000 * 60 * 60 * 24))
}

// Sellers may wrap products in @graph or list them as variants of one product.
function findVariant(html, url) {
  const [base, query] = url.split('?')
  const sku = new URLSearchParams(query).get('variant') + '-test'
  for (const match of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data
    try {
      data = JSON.parse(match[1])
    } catch {
      continue
    }
    for (const item of data?.['@graph'] ?? [data]) {
      for (const product of item?.hasVariant ?? [item]) {
        // A page's default variant can omit the query. Require its SKU to name that variant.
        const isDefault = product?.offers?.url === base && product.sku === sku
        if (product?.offers?.url === url || isDefault) return product.offers
      }
    }
  }
}

async function checkPanel(panel) {
  const ageDays = daysSince(panel.lastVerified)
  const stale = ageDays === null || ageDays > maxAgeDays
  const entry = {
    id: panel.id,
    seller: PROVIDERS[panel.providerId].name + ' / ' + PROVIDERS[panel.providerId].domain,
    name: panel.name,
    sourceUrl: panel.sourceUrl,
    lastVerified: panel.lastVerified,
    ageDays,
    stale,
    feeVerified: panel.feeVerified,
    httpStatus: null,
    priceStatus: skipNetwork ? 'skipped' : 'unknown',
    notes: [],
  }

  if (stale) {
    entry.notes.push(`Stale: lastVerified ${panel.lastVerified} (${ageDays ?? '?'}d ago > ${maxAgeDays}d)`)
  }

  const feeAge = panel.feeVerified && daysSince(panel.feeVerified)
  if (panel.feeVerified && (feeAge === null || feeAge > maxAgeDays)) {
    entry.notes.push(`Stale: required fee last verified ${panel.feeVerified} (${feeAge ?? '?'}d ago > ${maxAgeDays}d)`)
  }

  if (skipNetwork) return entry

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12_000)

  try {
    const res = await fetch(panel.sourceUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; HormonePanelDriftCheck/1.0; +https://hormonepanel.com/methodology)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    })
    entry.httpStatus = res.status

    if (!res.ok) {
      entry.priceStatus = res.status === 403 || res.status === 429 ? 'blocked' : 'http_error'
      entry.notes.push(`HTTP ${res.status}`)
      return entry
    }

    const html = await res.text()
    if (panel.providerId === 'everlywell' || panel.providerId === 'ulta') {
      // A page may include several products. Match the exact variant URL.
      const expected = getOffer(panel.id)
      const actual = findVariant(html, panel.sourceUrl)
      if (!actual || actual.priceCurrency !== 'USD' || Number(actual.price) !== expected.price) {
        entry.priceStatus = 'price_not_found'
        entry.notes.push('Check product metadata for the expected variant and price')
      } else {
        entry.priceStatus = 'matched'
      }
      const stock = expected.outOfStock ? 'OutOfStock' : 'InStock'
      if (actual?.availability !== 'https://schema.org/' + stock) {
        entry.notes.push('Check availability before including this listing in recommendations')
      }
    } else if (panel.priceUsd !== null) {
      const expected = `$${panel.priceUsd}`
      if (html.includes(expected)) {
        entry.priceStatus = 'matched'
      } else {
        entry.priceStatus = 'price_not_found'
        entry.notes.push(`Expected ${expected} not found in static HTML (may have changed or be CSR)`)
      }
    } else {
      const hasStaticPrice = /\$\d{2,3}(?:\.\d{2})?/.test(html)
      entry.priceStatus = hasStaticPrice ? 'price_now_visible' : 'still_client_rendered'
      if (hasStaticPrice) {
        entry.notes.push('Price was null (CSR) but a dollar amount now appears in static HTML')
      }
    }
  } catch (err) {
    entry.priceStatus = 'fetch_error'
    entry.notes.push(`Fetch error: ${err instanceof Error ? err.message : String(err)}`)
  } finally {
    clearTimeout(timer)
  }

  return entry
}

const { PANELS: panels, PROVIDERS, getOffer } = await loadPanels()
const results = []
for (const panel of panels) {
  results.push(await checkPanel(panel))
}

const flagged = results.filter((r) => r.notes.length > 0)

if (jsonMode) {
  console.log(JSON.stringify({ checkedAt: new Date().toISOString(), maxAgeDays, total: results.length, flaggedCount: flagged.length, results }, null, 2))
} else {
  console.log(`Checked ${results.length} panels (maxAgeDays=${maxAgeDays}): ${flagged.length} flagged`)
  for (const r of results) {
    const icon = r.notes.length ? '!' : '✓'
    console.log(`  [${icon}] ${r.id} (${r.priceStatus}, ${r.ageDays ?? '?'}d, fee ${r.feeVerified ?? 'unconfirmed'}) ${r.notes.join(' | ')}`)
  }
}

if (strictMode && flagged.length > 0) {
  process.exit(1)
}
