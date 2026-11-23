import { Link } from 'react-router-dom'
import { Page, Card } from '../components/ui'
import { ARTICLES } from '../data/articles'
import { GradeBadge } from '../components/GradeBadge'
import { useSeo, SITE } from '../lib/seo'

const SECTIONS = [
  {
    to: '/understand',
    title: 'Understand',
    body: 'What each marker actually means, how timing and collection change results, and the clinical caveats sellers skip.',
    cta: 'Start with your situation',
  },
  {
    to: '/compare',
    title: 'Compare',
    body: 'Living comparison tables of popular panels — markers, collection, price, turnaround, HSA/FSA — from each seller’s own page.',
    cta: 'See the comparison',
  },
  {
    to: '/tools',
    title: 'Measure',
    body: 'Browser-only tools: a bioavailable-T calculator, a panel completeness checker, a prep checklist, and a results worksheet.',
    cta: 'Open the tools',
  },
  {
    to: '/find',
    title: 'Find',
    body: 'A directory of testing options ranked by transparency and lab accreditation — never by what they pay us.',
    cta: 'Browse options',
  },
]

export function Home() {
  const featured = ARTICLES.slice(0, 3)
  useSeo({
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.name,
      url: SITE.url,
      description: SITE.defaultDescription,
    },
  })
  return (
    <>
      <section className="border-b border-line bg-gradient-to-br from-brand-wash via-paper to-plum-wash">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-light bg-surface px-3 py-1 text-sm font-medium text-brand-dark">
            Evidence-graded · Sells nothing · Discloses every fee
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-ink md:text-5xl">
            Understand your hormone panel{' '}
            <span className="text-brand-dark">before you pay for one.</span>
          </h1>
          <p className="mt-5 max-w-reading text-lg leading-relaxed text-ink-soft">
            The conversation about hormone panels that most sites skip: what the markers mean, when a
            panel is useful versus marketing, and which options include what at what price. We sell no
            tests of our own, and we rank nothing by who pays us.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/understand"
              className="rounded-lg bg-brand px-5 py-3 font-medium text-surface transition-colors hover:bg-brand-dark"
            >
              I have labs — help me read them
            </Link>
            <Link
              to="/compare"
              className="rounded-lg border border-line bg-surface px-5 py-3 font-medium text-ink transition-colors hover:border-brand-light"
            >
              Compare panels &amp; prices
            </Link>
          </div>
          <p className="mt-6 text-sm text-ink-muted">
            Written for women and men navigating midlife hormone questions — testosterone, menopause,
            thyroid, and everything the word &ldquo;comprehensive&rdquo; leaves undefined.
          </p>
        </div>
      </section>

      <Page>
        <div className="grid gap-5 md:grid-cols-2">
          {SECTIONS.map((s) => (
            <Card key={s.to} className="flex flex-col">
              <h2 className="text-xl font-semibold text-ink">{s.title}</h2>
              <p className="mt-2 flex-1 text-ink-soft">{s.body}</p>
              <Link
                to={s.to}
                className="mt-4 inline-flex items-center gap-1 font-medium text-brand-dark hover:gap-2"
              >
                {s.cta}
                <span aria-hidden>→</span>
              </Link>
            </Card>
          ))}
        </div>

        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-semibold text-ink">Start with your situation</h2>
            <Link to="/understand" className="text-sm font-medium text-brand-dark hover:underline">
              All articles →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {featured.map((a) => (
              <Card as="article" key={a.slug} className="flex flex-col">
                <div className="mb-3 flex items-center justify-between">
                  <GradeBadge grade={a.grade} />
                  <span className="text-xs text-ink-muted">{a.readMinutes} min</span>
                </div>
                <p className="text-xs font-medium uppercase tracking-wide text-brand-dark">
                  {a.entryPoint}
                </p>
                <h3 className="mt-1 font-serif text-lg font-semibold text-ink">
                  <Link to={`/understand/${a.slug}`} className="hover:text-brand-dark">
                    {a.title}
                  </Link>
                </h3>
                <p className="mt-2 flex-1 text-sm text-ink-soft">{a.summary}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-2xl border border-line bg-surface p-6 md:p-10">
          <div className="grid gap-6 md:grid-cols-[2fr_1fr] md:items-center">
            <div>
              <h2 className="text-2xl font-semibold text-ink">Why trust this site?</h2>
              <p className="mt-3 max-w-reading text-ink-soft">
                Because the incentives are on the table. Our value is education and honest comparison;
                affiliate fees are a byproduct of being useful, not the lead. Every referral link is
                disclosed, rankings use published criteria, and each claim carries an evidence grade so
                you can see how solid it is.
              </p>
            </div>
            <Link
              to="/methodology"
              className="inline-flex items-center justify-center rounded-lg border border-brand-light bg-brand-wash px-5 py-3 font-medium text-brand-dark hover:bg-brand-light/30"
            >
              Read our methodology →
            </Link>
          </div>
        </section>
      </Page>
    </>
  )
}
