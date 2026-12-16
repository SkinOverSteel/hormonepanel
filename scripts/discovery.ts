import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { origin } from '../lib/paths'

export type Entry = { url: string; title: string; description: string; indexable: boolean }
export function xml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
export function discovery(pages: Entry[]) {
  const visible = pages.filter((p) => p.indexable).sort((a, b) => a.url.localeCompare(b.url))
  return {
    sitemap:
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      visible.map((p) => '  <url><loc>' + xml(p.url) + '</loc></url>').join('\n') +
      '\n</urlset>\n',
    llms:
      '# hormonepanel\n\n> Educational lab testing guides and cost comparisons. Consult a clinician for medical advice.\n\n## Reviewed pages\n\n' +
      visible.map((p) => '- [' + p.title + '](' + p.url + '): ' + p.description).join('\n') +
      '\n',
    robots: 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n',
  }
}
export function writeDiscovery(entries: Entry[]) {
  const { sitemap, llms, robots } = discovery(entries)
  writeFileSync('out/sitemap.xml', sitemap)
  writeFileSync('out/llms.txt', llms)
  writeFileSync('out/robots.txt', robots)
}
export async function socialCard(entry: Entry) {
  const path = new URL(entry.url).pathname
  const image = '/og/' + (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) + '.png'
  const lines: string[] = []
  for (const word of entry.title.replace(' | hormonepanel', '').split(' ')) {
    const last = lines.at(-1)
    if (!last || last.length + word.length >= 22) lines.push(word)
    else lines[lines.length - 1] += ' ' + word
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#fafaf5"/><rect x="70" y="64" width="12" height="50" rx="6" fill="#cf6b36"/><text x="102" y="104" font-family="DejaVu Sans" font-size="43" font-weight="bold" fill="#12583f">hormonepanel</text>' +
    lines
      .map(
        (line, i) =>
          '<text x="68" y="' +
          (245 + i * 88) +
          '" font-family="DejaVu Serif" font-size="' +
          (lines.length > 3 ? 54 : 61) +
          '" fill="#182e25">' +
          xml(line) +
          '</text>',
      )
      .join('') +
    '</svg>'
  mkdirSync('out/og', { recursive: true })
  const tube = await sharp('public/images/serum-384.webp').resize(330).png().toBuffer()
  await sharp(Buffer.from(svg))
    .composite([{ input: tube, left: 857, top: 185, blend: 'multiply' }])
    .png()
    .toFile('out' + image)
  return origin + image
}
