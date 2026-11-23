import { track } from '@vercel/analytics'
import { Link, useParams } from 'react-router-dom'
import { Page } from '../components/ui'
import { GradeBadge } from '../components/GradeBadge'
import { ArticleBody } from '../components/ArticleBody'
import { MedicalDisclaimer } from '../components/Disclosure'
import { ARTICLES_BY_SLUG } from '../data/articles'
import { MARKERS_BY_ID } from '../data/markers'
import { useSeo, SITE } from '../lib/seo'
import { NotFound } from './NotFound'

export function ArticlePage() {
  const { slug } = useParams()
  const article = slug && Object.prototype.hasOwnProperty.call(ARTICLES_BY_SLUG, slug)
    ? ARTICLES_BY_SLUG[slug]
    : undefined

  return article ? <ArticleContent article={article} /> : <NotFound />
}

function ArticleContent({ article }: { article: (typeof ARTICLES_BY_SLUG)[string] }) {
  useSeo({
    title: article.title,
    description: article.summary,
    path: `/understand/${article.slug}`,
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.summary,
      datePublished: article.updated,
      dateModified: article.updated,
      author: { '@type': 'Organization', name: SITE.name },
      publisher: { '@type': 'Organization', name: SITE.name },
      mainEntityOfPage: `${SITE.url}/understand/${article.slug}`,
    },
  })

  const related = (article.relatedMarkers ?? [])
    .map((id) => MARKERS_BY_ID[id])
    .filter(Boolean)

  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-reading">
        <Link to="/understand" className="text-sm font-medium text-brand-dark hover:underline">
          ← Understand
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <GradeBadge grade={article.grade} size="md" />
          <span className="text-sm text-ink-muted">
            {article.readMinutes} min read · updated {article.updated}
          </span>
        </div>
        <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-brand-dark">
          {article.entryPoint}
        </p>
        <h1 className="mt-1 text-3xl font-semibold leading-tight text-ink md:text-4xl">
          {article.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{article.summary}</p>

        <hr className="my-8 border-line" />

        {article.slug === 'is-a-full-panel-worth-it' && (
          <nav aria-label="Compare testing options" className="mb-8 rounded-xl border border-line bg-surface p-5">
            <h2 className="font-serif text-xl font-semibold text-ink">Compare by the question you want to answer</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <li>
                <Link to="/compare?concern=low-t-men" className="text-brand-dark underline"
                  onClick={() => track('Guide to comparison click', { guide: article.slug, option: 'testosterone' })}>
                  Single-marker and broader testosterone tests
                </Link>
              </li>
              <li>
                <Link to="/compare?concern=perimenopause" className="text-brand-dark underline"
                  onClick={() => track('Guide to comparison click', { guide: article.slug, option: 'perimenopause' })}>
                  Perimenopause panels
                </Link>
              </li>
            </ul>
          </nav>
        )}

        <ArticleBody blocks={article.body} />

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-3 font-serif text-xl font-semibold text-ink">Markers referenced here</h2>
            <div className="flex flex-wrap gap-2">
              {related.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-soft"
                >
                  {m.name}
                  <GradeBadge grade={m.grade} withLabel={false} />
                </span>
              ))}
            </div>
          </section>
        )}

        <div className="mt-12">
          <MedicalDisclaimer />
        </div>

        <div className="mt-8 rounded-xl border border-line bg-surface p-5">
          <p className="font-medium text-ink">Next steps</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li>
              <Link to="/tools/panel-completeness" className="text-brand-dark hover:underline">
                Check whether a panel covers your concern →
              </Link>
            </li>
            <li>
              <Link to="/tools/results-worksheet" className="text-brand-dark hover:underline">
                Build a results worksheet for your clinician →
              </Link>
            </li>
            <li>
              <Link to="/compare" className="text-brand-dark hover:underline"
                onClick={() => track('Guide to comparison click', { guide: article.slug, option: 'all' })}>
                Compare panels and prices →
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </Page>
  )
}
