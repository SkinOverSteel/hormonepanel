import { Link, useParams } from 'react-router-dom'
import { Page } from '../components/ui'
import { GradeBadge } from '../components/GradeBadge'
import { ArticleBody } from '../components/ArticleBody'
import { MedicalDisclaimer } from '../components/Disclosure'
import { CrossLink } from '../components/CrossLink'
import { ARTICLES_BY_SLUG } from '../data/articles'
import { MARKERS_BY_ID } from '../data/markers'
import { useSeo, SITE } from '../lib/seo'
import { NotFound } from './NotFound'

// Article-specific cross-links into skinoversteel.com's deeper coverage.
const CROSS_LINKS: Record<string, { body: string; cta: string }> = {
  'labs-in-hand-no-context': {
    body: 'Working through your own results? skinoversteel.com’s "read your labs" content walks through testosterone and related markers in depth, from a men’s-health angle.',
    cta: 'Read your labs on skinoversteel.com',
  },
  'mens-t-vs-broader-panel': {
    body: 'skinoversteel.com owns the deeper men’s testosterone and ED conversation — what a confirmed low result means and the options for acting on it.',
    cta: 'Explore testosterone & ED on skinoversteel.com',
  },
}

export function ArticlePage() {
  const { slug } = useParams()
  const article = slug ? ARTICLES_BY_SLUG[slug] : undefined

  useSeo({
    title: article ? article.title : 'Article not found',
    description: article?.summary,
    path: `/understand/${slug ?? ''}`,
    type: 'article',
    jsonLd: article
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.summary,
          datePublished: article.updated,
          dateModified: article.updated,
          author: { '@type': 'Organization', name: SITE.name },
          publisher: { '@type': 'Organization', name: SITE.name },
          mainEntityOfPage: `${SITE.url}/understand/${article.slug}`,
        }
      : undefined,
  })

  if (!article) return <NotFound />

  const related = (article.relatedMarkers ?? [])
    .map((id) => MARKERS_BY_ID[id])
    .filter(Boolean)
  const cross = CROSS_LINKS[article.slug]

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

        {cross && <CrossLink body={cross.body} href="https://skinoversteel.com" cta={cross.cta} />}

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
              <Link to="/compare" className="text-brand-dark hover:underline">
                Compare panels and prices →
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </Page>
  )
}
