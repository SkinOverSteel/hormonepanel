import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { offers } from '../data/offers'
import { origin } from '../lib/paths'
import { isFresh } from '../lib/content'
import { pageSource } from './page-source'
import { discovery, type Entry } from './discovery'
import { brokenLinks, indexingErrors, inspect, type Render } from './export-audit'

const errors: string[] = []
const read = (file: string) => readFileSync(file, 'utf8')
function output(dir: string) {
  const pages = new Map<string, Render>()
  for (const file of globSync(dir + '/**/*.html').sort()) {
    const route = file.slice(dir.length, -5).replace(/^\/index$/, '/')
    if (route === '/404') continue
    try {
      pages.set(route, inspect(read(file)))
    } catch (error) {
      errors.push(file + ': ' + error)
    }
  }
  if (!pages.has('/')) errors.push('Missing ' + dir + '/index.html')
  return pages
}
const pages = output('out')
const legacy = output('dist')
// Freeze the production URL contract independently of both route generators.
const retained = ['/understand', '/find', '/metabolic', '/tools', '/tools/bioavailable-testosterone',
  '/tools/panel-completeness', '/tools/timing-prep', '/tools/results-worksheet', '/tools/metabolic-context']
for (const route of [...retained, '/', '/compare', '/methodology']) {
  if (!legacy.has(route)) errors.push('Lost legacy route: ' + route)
}
for (const [route, page] of legacy) {
  if (!pages.has(route) && !retained.includes(route)) errors.push('Unmapped legacy route: ' + route)
  if (page.canonicals.length !== 1 || page.canonicals[0] !== origin + route ||
      page.robots.some(value => /\b(noindex|none)\b/i.test(value)))
    errors.push('Legacy canonical or indexing mismatch: ' + route)
}
const entries: Entry[] = []
const sources = globSync('content/**/*.mdx').sort().map(file => {
  const route = file.slice(7, -4).replace(/^\/site\//, '/').replace(/^\/home\/index$/, '/').replace(/\/index$/, '')
  const page = pages.get(route)
  try {
    const { data, reviewed, reviewer } = pageSource(file)
    const stage = 'stage' in data ? data.stage : 'published'
    const url = origin + route
    if (!page) throw Error('Route absent from export')
    if (stage === 'published' && (!reviewed || !reviewer)) throw Error('Missing clinical approval')
    const issues = indexingErrors(page, url, reviewed)
    if (page.titles[0] !== data.title || page.descriptions[0] !== data.description) issues.push('stale metadata')
    if (issues.length) errors.push(route + ': ' + issues.join(', '))
    entries.push({ url, title: data.title, description: data.description, indexable: !!reviewed })
    return { route, stage, reviewer: reviewer?.id ?? null, reviewed, robots: page.robots }
  } catch (error) {
    errors.push(file + ': ' + error)
    return { route, stage: 'invalid', reviewed: null }
  }
})
for (const route of pages.keys()) {
  if (!sources.some(s => s.route === route)) errors.push('Orphan export: ' + route)
}
for (const [key, expected] of Object.entries(discovery(entries))) {
  const file = 'out/' + key + (key === 'sitemap' ? '.xml' : '.txt')
  if (!globSync(file).length || read(file) !== expected) errors.push('Discovery mismatch: ' + file)
}
const broken = brokenLinks(pages, legacy)
const stale = offers.filter(o => !isFresh(o.lastVerified)).map(({ id, lastVerified }) => ({ id, lastVerified }))
const missingFees = offers.filter(o => o.mandatoryFees === null).map(o => o.id)
const missingPrices = offers.filter(o => o.price === null).map(o => o.id)
const pending = sources.filter(s => !s.reviewed).length
const quality = sources.length > 0 && !errors.length && !broken.length
const ready = quality && !pending && !stale.length && !missingFees.length && !missingPrices.length
const report = { quality, ready, pending, stale, missingFees, missingPrices, broken, errors, sources }
writeFileSync('readiness.json', JSON.stringify(report, null, 2) + '\n')
console.log({ ...report, sources: sources.length })
if (!quality || (process.argv.includes('--publish') && !ready)) process.exitCode = 1
