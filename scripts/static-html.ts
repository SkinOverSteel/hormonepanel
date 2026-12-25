import { socialCard, writeDiscovery, xml, type Entry } from './discovery'
import { origin } from '../lib/paths'
import { globSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { parse, serialize, type DefaultTreeAdapterMap } from 'parse5'

// Plain links and server components need no App Router hydration. Strip the
// framework scripts and their preload hints from the deployable HTML only.
function clean(node: DefaultTreeAdapterMap['parentNode']) {
  node.childNodes = node.childNodes.filter((child) => {
    if (!('tagName' in child)) return true
    const attr = (name: string) => child.attrs.find((a) => a.name === name)?.value
    if (child.tagName === 'script') {
      if (
        attr('type') === 'application/ld+json' ||
        attr('src') === '/search-cta.js' ||
        attr('src') === '/cost-cta.js' ||
        attr('src') === '/quiz.js' ||
        attr('src') === '/decision.js'
      )
        return true
      if (attr('src')?.startsWith('/_next/') || !attr('src')) return false
      throw Error('Unexpected script ' + attr('src'))
    }
    if (child.tagName === 'link' && attr('as') === 'script') return false
    clean(child)
    return true
  })
}
// Relative asset URLs resolve against the page once a stylesheet is inlined.
const inlineCss = (src: string) =>
  readFileSync('out' + src, 'utf8').replace(
    /url\((["']?)(\.{1,2}\/[^"')]+)\1\)/g,
    (_, quote, path) => 'url(' + quote + new URL(path, origin + src).pathname + quote + ')',
  )

// Next.js exports its internal not-found route alongside 404.html. Hosts only need the latter.
for (const path of ['out/_not-found', 'out/_not-found.html', 'out/_not-found.txt'])
  rmSync(path, { recursive: true, force: true })

const entries: Entry[] = []
for (const file of globSync('out/**/*.html')) {
  const doc = parse(readFileSync(file, 'utf8'))
  clean(doc)
  let html = serialize(doc)
  if (file !== 'out/404.html') {
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)![1]!)[
      '@graph'
    ]
    const page = graph.find((item: Record<string, string>) => item['@type'] === 'MedicalWebPage')
    const route = file === 'out/index.html' ? '/' : '/' + file.slice(4, -5)
    if (
      page.url !== origin + route ||
      new URL(html.match(/rel="canonical" href="([^"]+)"/)![1]!).href !== page.url ||
      !html.includes('id="decision"')
    )
      throw Error('Missing canonical or decision on ' + route)
    const entry = {
      url: page.url,
      title: page.name,
      description: page.description,
      indexable: !html.includes('name="robots" content="noindex'),
    }
    if (entry.indexable && (!page.reviewedBy || !page.lastReviewed))
      throw Error('Unreviewed indexable page ' + route)
    entries.push(entry)
    const image = await socialCard(entry)
    const tags = Object.entries({
      title: entry.title,
      description: entry.description,
      url: entry.url,
      image,
      'image:width': '1200',
      'image:height': '630',
      'image:alt': entry.title,
      type: 'article',
      site_name: 'hormonepanel',
    })
      .map(([key, value]) => '<meta property="og:' + key + '" content="' + xml(value) + '">')
      .join('')
    html = html.replace(/<meta (?:property="og:[^"]+"|name="twitter:card") content="[^"]*">/g, '')
    html = html.replace(
      '</head>',
      () => tags + '<meta name="twitter:card" content="summary_large_image"></head>',
    )
    // The small per-route styles can render immediately, ahead of local fonts.
    html = html.replace(
      /<link rel="stylesheet" href="(\/_next\/static\/[^"?]+\.css)"[^>]*>/g,
      (_, src) => '<style>' + inlineCss(src) + '</style>',
    )
    if (!html.includes('<style>') || html.includes('rel="stylesheet"'))
      throw Error('Stylesheet not inlined on ' + route)
  }
  writeFileSync(file, html)
}
writeDiscovery(entries)
console.log(
  'Generated social cards for',
  entries.length,
  'pages and listed',
  entries.filter((p) => p.indexable).length,
  'reviewed pages',
)

// A migrated route can have incoming links from any content family.
const htmlByPath = new Map(
  entries.map(({ url }) => {
    const route = new URL(url).pathname
    return [route, readFileSync('out' + (route === '/' ? '/index' : route) + '.html', 'utf8')] as const
  }),
)
let links = 0
for (const [route, html] of htmlByPath) {
  for (const match of html.matchAll(/<a [^>]*?href="([/#][^"]*)"/g)) {
    const target = new URL(match[1]!, origin + route)
    const page = htmlByPath.get(target.pathname)
    if (!page || (target.hash && !page.includes('id="' + target.hash.slice(1) + '"')))
      throw Error('Missing destination ' + match[1] + ' on ' + route)
    links++
  }
}
console.log('Checked', links, 'internal links')
