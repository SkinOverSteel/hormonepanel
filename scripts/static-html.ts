import { globSync, readFileSync, writeFileSync } from 'node:fs'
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
        attr('src') === '/quiz.js'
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
for (const file of globSync('out/**/*.html')) {
  const doc = parse(readFileSync(file, 'utf8'))
  clean(doc)
  writeFileSync(file, serialize(doc))
}
