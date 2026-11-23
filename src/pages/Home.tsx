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
      <section className="hero-panel border-b border-editorial bg-editorial">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <p className="mb-4 text-sm font-semibold text-brand-light">
              Evidence-graded · Sells nothing · Discloses every fee
            </p>
            <h1 className="max-w-[15ch] text-5xl font-semibold leading-[0.98] text-white sm:text-6xl">
              Understand your hormone panel{' '}
              <span className="text-[#c4e9dd]">before you pay for one.</span>
            </h1>
            <p className="mt-5 max-w-reading text-lg leading-relaxed text-emerald-50">
              Learn what your markers mean, when testing can help, and how panels compare on coverage and price.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/understand"
                className="rounded-lg bg-white px-5 py-3 font-semibold text-editorial transition-colors hover:bg-brand-wash focus-visible:ring-brand-light focus-visible:ring-offset-editorial"
              >
                Help me read my results
              </Link>
              <Link
                to="/compare"
                className="rounded-lg border border-white/50 px-5 py-3 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:ring-brand-light focus-visible:ring-offset-editorial"
              >
                Compare panels &amp; prices
              </Link>
            </div>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-emerald-100">
              Written for women and men navigating midlife hormone questions — testosterone, menopause,
              thyroid, and everything the word &ldquo;comprehensive&rdquo; leaves undefined.
            </p>
          </div>
          <figure className="overflow-hidden rounded-2xl border border-white/[0.15] bg-editorial shadow-xl">
            <img
              src="/images/lab-report-review.webp"
              alt="A person reviewing an example lab report at a desk"
              width={1080}
              height={720}
              className="aspect-[3/2] w-full object-cover"
            />
          </figure>
        </div>
      </section>

      <Page>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTIONS.map((s) => (
            <Card key={s.to} className="flex flex-col border-t-2 border-t-brand">
              <h2 className="text-xl font-semibold text-ink">{s.title}</h2>
              <p className="mt-2 flex-1 text-ink-soft">{s.body}</p>
              <Link
                to={s.to}
                className="mt-4 font-semibold text-brand-dark underline-offset-4 hover:underline"
              >
                {s.cta}
              </Link>
            </Card>
          ))}
        </div>

        <section className="mt-16">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold text-ink">Start with your situation</h2>
            <Link to="/understand" className="text-sm font-medium text-brand-dark hover:underline">
              All articles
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

        <section
          aria-labelledby="why-trust"
          className="mt-16 overflow-hidden rounded-2xl border border-editorial bg-editorial"
        >
          <div className="grid md:grid-cols-[1.2fr_1fr]">
            <div className="p-6 sm:p-9 lg:p-12">
              <h2 id="why-trust" className="font-serif text-4xl font-semibold leading-tight text-white">
                Why trust this site?
              </h2>
              <p className="mt-3 max-w-lg leading-relaxed text-emerald-50">
                We organize direct-to-consumer hormone tests so you can see what’s included,
                what it costs, and where to order before choosing a seller.
              </p>
              <dl className="mt-6 divide-y divide-white/[0.15] border-y border-white/[0.15]">
                <div className="py-3">
                  <dt className="font-semibold text-white">See what you’re paying for</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-emerald-100">
                    Compare included markers, collection methods, and listed prices with required fees.
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-white">Go directly to the source</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-emerald-100">
                    Each comparison shows when we last checked it and links to the seller’s listing,
                    where you can confirm availability and order.
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-white">Know how links are funded</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-emerald-100">
                    We label referral links beside the listing. Referral fees contribute zero to the directory score.
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link
                  to="/find"
                  className="inline-flex min-h-11 items-center rounded-lg bg-white px-4 py-2.5 font-semibold text-editorial hover:bg-brand-wash focus-visible:ring-brand-light focus-visible:ring-offset-editorial"
                >
                  Browse testing options
                </Link>
                <Link
                  to="/methodology"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline decoration-brand-light underline-offset-4 focus-visible:ring-brand-light focus-visible:ring-offset-editorial"
                >
                  How we evaluate listings
                </Link>
              </div>
            </div>
            <figure className="relative min-w-0 border-t border-white/[0.15] md:border-l md:border-t-0">
              <img
                src="/images/lab-listing-review.webp"
                alt=""
                width={900}
                height={1080}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover object-[center_46%] md:absolute md:inset-0 md:h-full"
              />
            </figure>
          </div>
        </section>
      </Page>
    </>
  )
}
