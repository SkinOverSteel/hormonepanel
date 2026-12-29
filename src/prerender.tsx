import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom'
import { ARTICLES_BY_SLUG } from './data/articles'
import { SeoContext, SITE } from './lib/seo'
import { atlas, atlasPath } from '../data/atlas'
import { routes } from './router'

const handler = createStaticHandler(routes)
const children = routes[0].children ?? []

export const siteUrl = SITE.url
export const paths = [
  '/',
  ...children.flatMap(({ path }) => path && !/[:*]/.test(path) ? [`/${path}`] : []),
  ...atlas.map(({ id }) => atlasPath(id)),
  ...Object.keys(ARTICLES_BY_SLUG).map((slug) => `/understand/${slug}`),
]

const escape = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character] ?? character)

export async function renderPage(path: string) {
  const context = await handler.query(new Request(SITE.url + path))
  if (context instanceof Response) throw new Error(`Unexpected response for ${path}`)
  const metadata: Parameters<NonNullable<React.ContextType<typeof SeoContext>>>[0][] = []
  const body = renderToString(
    <SeoContext.Provider value={(input) => metadata.push(input)}>
      <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} />
    </SeoContext.Provider>,
  )
  const seo = metadata[metadata.length - 1]
  if (!seo || seo.path !== path) throw new Error(`Missing or mismatched metadata for ${path}`)

  const title = seo.title ? `${seo.title} · ${SITE.name}` : SITE.defaultTitle
  const description = seo.description ?? SITE.defaultDescription
  const url = SITE.url + seo.path
  const meta = (key: string, value: string) =>
    `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}" />`

  const head = [
    `<title>${escape(title)}</title>`,
    meta('description', description),
    seo.noindex ? meta('robots', 'noindex') : `<link rel="canonical" href="${escape(url)}" />`,
    meta('og:site_name', SITE.name),
    meta('og:type', seo.type ?? 'website'),
    meta('og:url', url),
    meta('og:title', seo.title ?? title),
    meta('og:description', description),
    meta('og:image', SITE.ogImage),
    meta('og:image:width', '1200'),
    meta('og:image:height', '630'),
    meta('og:image:alt', SITE.defaultTitle),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', seo.title ?? title),
    meta('twitter:description', description),
    meta('twitter:image', SITE.ogImage),
    seo.jsonLd
      ? `<script id="hp-jsonld" type="application/ld+json">${JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c')}</script>`
      : '',
  ].join('\n    ')
  return { body, head }
}
