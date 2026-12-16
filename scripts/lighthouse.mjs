import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const directory = process.env.HP_REPORT_DIR || 'lighthouse-results'
const origin = process.env.HP_AUDIT_ORIGIN || 'http://127.0.0.1:3000'
const routes = process.argv.slice(2)
const mobile = routes.length === 1 && routes[0] === '--mobile-pr'
if (mobile) routes.splice(0, 1, '/', '/cost')
if (!routes.length)
  routes.push(
    '/',
    '/tests/total-t',
    '/tests/amh',
    '/panels/labcorp-lipids',
    '/panels/quest-menopause',
    '/cost',
    '/quiz',
    '/compare/marek-base-vs-marek-comprehensive',
    '/understand/mens-t-vs-broader-panel',
    '/methodology',
  )
mkdirSync(directory, { recursive: true })
function audit(route, folder) {
  mkdirSync(folder, { recursive: true })
  const file = join(folder, (route.slice(1).replaceAll('/', '-') || 'home') + '.json')
  const env = { ...process.env }
  if (!env.CHROME_PATH && existsSync('/usr/bin/chromium')) env.CHROME_PATH = '/usr/bin/chromium'
  execFileSync(
    'node_modules/.bin/lighthouse',
    [
      new URL(route, origin).href,
      '--quiet',
      '--only-categories=performance,accessibility,seo',
      '--output=json',
      '--output-path=' + file,
      '--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',
    ],
    { env, stdio: 'inherit' },
  )
  const { categories, audits, runtimeError } = JSON.parse(readFileSync(file, 'utf8'))
  if (runtimeError) throw Error(runtimeError.message)
  const score = (k) => Math.round(categories[k].score * 100)
  const row = {
    route,
    performance: score('performance'),
    accessibility: score('accessibility'),
    seo: score('seo'),
    lcp: audits['largest-contentful-paint'].numericValue,
    cls: audits['cumulative-layout-shift'].numericValue,
    issues: ['accessibility', 'seo'].flatMap((k) =>
      categories[k].auditRefs.filter((a) => a.weight && audits[a.id].score === 0).map((a) => a.id),
    ),
  }
  console.log(JSON.stringify(row))
  return row
}

const results = []
for (let run = 1; run <= (mobile ? 3 : 1); run++) {
  for (const route of routes) {
    const row = audit(route, mobile ? join(directory, 'run-' + run) : directory)
    results.push(row)
    writeFileSync(join(directory, 'summary.json'), JSON.stringify(results, null, 2))
    if (!mobile && (
      row.performance < 95 ||
      row.accessibility < 95 ||
      row.seo !== 100 ||
      !(row.lcp < 1800 && row.cls < 0.05)
    )) process.exitCode = 1
  }
}

// The PR benchmark covers the two highest-traffic routes. The full release
// audit above still requires SEO 100 and checks each page individually.
if (mobile) {
  for (const route of routes) {
    const samples = results.filter((row) => row.route === route)
    const median = (metric) => samples.map((row) => row[metric]).sort((a, b) => a - b)[1]
    const performance = median('performance')
    const lcp = median('lcp')
    const cls = median('cls')
    console.log(JSON.stringify({ route, median: { performance, lcp, cls } }))
    if (!(performance > 95 && lcp < 1800 && cls < 0.05) ||
      samples.some((row) => row.accessibility < 95 || row.issues.some((id) => id !== 'is-crawlable')))
      process.exitCode = 1
  }
}
