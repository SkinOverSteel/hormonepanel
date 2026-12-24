import { track } from '@vercel/analytics'
import { Link, useParams } from 'react-router-dom'
import { Page } from '../components/ui'
import { GuideCitation } from '../components/GuideCitation'
import { SOURCES } from '../data/sources'
import { GradeBadge } from '../components/GradeBadge'
import { GRADE_META } from '../data/types'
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
  const path = `/understand/${article.slug}`
  const url = SITE.url + path
  const sourceIds = [...new Set(article.body.flatMap((block) => block.sources ?? []))]
  const headings = article.body.filter((block) => block.type === 'h2' || block.type === 'h3')
  const citation = `${SITE.name}. “${article.title}” Updated ${article.updated}. ${url}`

  useSeo({
    title: article.title,
    description: article.summary,
    path,
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.summary,
      dateModified: article.updated,
      author: { '@type': 'Organization', name: SITE.name },
      publisher: { '@type': 'Organization', name: SITE.name },
      mainEntityOfPage: url,
      citation: sourceIds.map((id) => SOURCES[id].url),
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
            {article.readMinutes} min read · updated <time dateTime={article.updated}>{article.updated}</time>
          </span>
        </div>
        <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-brand-dark">
          {article.entryPoint}
        </p>
        <h1 className="mt-1 text-3xl font-semibold leading-tight text-ink md:text-4xl/10">
          {article.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{article.summary}</p>

        <section
          aria-label="Evidence grade summary"
          className="mt-6 rounded-2xl border border-line bg-card p-4 text-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GradeBadge grade={article.grade} />
              <span className="font-semibold text-ink">
                Overall guide evidence: {GRADE_META[article.grade].label}
              </span>
            </div>
            <Link to="/methodology#grading" className="text-brand-dark hover:underline">
              How we grade A–D →
            </Link>
          </div>
          <p className="mt-2 text-ink-soft">{GRADE_META[article.grade].blurb}</p>
        </section>

        <GuideCitation key={article.slug} url={url} citation={citation} />
        <nav aria-label="On this page" className="my-8 rounded-2xl border border-line bg-card px-4 py-4">
          <p className="text-sm font-semibold text-ink">On this page</p>
          <ul className="mt-2 space-y-1 text-sm">
            {headings.map((heading) => (
              <li key={heading.id} className={heading.type === 'h3' ? 'pl-4' : undefined}>
                <a href={`#${heading.id}`} className="inline-block py-1 text-brand-dark hover:underline">{heading.text}</a>
              </li>
            ))}
            <li><a href="#sources" className="inline-block py-1 text-brand-dark hover:underline">Sources</a></li>
          </ul>
        </nav>

        {article.slug !== 'is-a-full-panel-worth-it' && (
          <nav aria-label="Related tools and comparisons" className="mb-8 rounded-2xl border border-line bg-card p-5">
            <h2 className="font-serif text-lg font-semibold text-ink">Put this guide to use</h2>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <li>
                <Link
                  to={
                    article.slug.includes('mens-t') || article.slug.includes('trt')
                      ? '/compare?concern=low-t-men'
                      : article.slug.includes('perimenopause') || article.slug.includes('progesterone') || article.slug.includes('pcos')
                        ? '/compare?concern=perimenopause'
                        : article.slug.includes('thyroid')
                          ? '/compare?concern=thyroid'
                          : '/compare'
                  }
                  className="text-brand-dark underline"
                  onClick={() => track('Guide to compare', { guide: article.slug })}
                >
                  Compare relevant panels →
                </Link>
              </li>
              <li>
                <Link to="/tools/panel-completeness" className="text-brand-dark underline">
                  Check panel completeness →
                </Link>
              </li>
              <li>
                <Link to="/tools/timing-prep" className="text-brand-dark underline">
                  Timing &amp; prep checklist →
                </Link>
              </li>
            </ul>
          </nav>
        )}

        {article.slug === 'is-a-full-panel-worth-it' && (
          <nav aria-label="Compare testing options" className="mb-8 rounded-2xl border border-line bg-card p-5">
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

        <ArticleBody blocks={article.body} sourceIds={sourceIds} />

        <section id="sources" aria-labelledby="sources-heading" className="mt-10 scroll-mt-24 border-t border-line pt-6">
          <h2 id="sources-heading" className="font-serif text-2xl font-semibold text-ink">Sources</h2>
          <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-ink-soft">
            {sourceIds.map((id) => (
              <li key={id} id={`source-${id}`} className="scroll-mt-24 pl-1">
                <span className="block text-ink-muted">{SOURCES[id].publisher}</span>
                <a href={SOURCES[id].url} className="font-medium text-brand-dark underline underline-offset-4">
                  {SOURCES[id].title}
                </a>
              </li>
            ))}
          </ol>
        </section>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-3 font-serif text-xl font-semibold text-ink">Markers referenced here</h2>
            <div className="flex flex-wrap gap-2">
              {related.map((m) => (
                <Link
                  to={`/understand#marker-${m.id}`}
                  key={m.id}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-soft"
                >
                  {m.name}
                  {m.grade && <GradeBadge grade={m.grade} withLabel={false} />}
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-12">
          <MedicalDisclaimer />
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-card p-5">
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
