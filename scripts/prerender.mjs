import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { paths, renderPage, siteUrl } from '../.prerender/prerender.js'

const template = await readFile('dist/index.html', 'utf8')
for (const path of [...paths, '/404']) {
  const { body, head } = await renderPage(path)
  const output = path === '/' ? 'dist/index.html' : `dist${path}.html`
  const html = template
    .replace(/<!-- route-meta:start -->[\s\S]*?<!-- route-meta:end -->/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, html)
}

await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n')}
</urlset>
`)
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
await rm('.prerender', { recursive: true, force: true })
console.log(`Pre-rendered ${paths.length} public pages and a 404 page.`)
