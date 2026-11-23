// Generates public/sitemap.xml and public/robots.txt from the known routes
// plus the article slugs parsed out of src/data/articles.ts. Runs as the first
// step of `npm run build` so the sitemap never drifts from the routes.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const SITE = 'https://hormonepanel.com'

const STATIC_ROUTES = [
  '/',
  '/understand',
  '/metabolic',
  '/compare',
  '/tools',
  '/tools/bioavailable-testosterone',
  '/tools/panel-completeness',
  '/tools/timing-prep',
  '/tools/results-worksheet',
  '/tools/metabolic-context',
  '/find',
  '/methodology',
]

// Parse article slugs without importing TS: match `slug: '...'` lines.
function articleSlugs() {
  const src = readFileSync(resolve(root, 'src/data/articles.ts'), 'utf8')
  const slugs = []
  const re = /slug:\s*'([^']+)'/g
  let m
  while ((m = re.exec(src)) !== null) slugs.push(m[1])
  return slugs
}

const today = new Date().toISOString().slice(0, 10)
const urls = [...STATIC_ROUTES, ...articleSlugs().map((s) => `/understand/${s}`)]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${
        u === '/' || u === '/compare' || u === '/find' ? 'weekly' : 'monthly'
      }</changefreq>\n  </url>`,
  )
  .join('\n')}
</urlset>
`

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`

writeFileSync(resolve(root, 'public/sitemap.xml'), sitemap)
writeFileSync(resolve(root, 'public/robots.txt'), robots)
console.log(`gen-sitemap: wrote ${urls.length} URLs to public/sitemap.xml and public/robots.txt`)
