import { PROVIDERS } from '../data/providers'
import { track } from '@vercel/analytics'
import { Link } from 'react-router-dom'
import { BiomarkerShowcaseCard } from '../components/BiomarkerShowcaseCard'
import { ChecklistCapture } from '../components/ChecklistCapture'
import { PanelComparisonPreview } from '../components/PanelComparisonPreview'
import { Page, Card } from '../components/ui'
import { DATA_IS_PLACEHOLDER, PANELS } from '../data/panels'
import {
  HOME_FAQ,
  HOME_GUIDES,
  HOME_HERO_IMAGE_ALT,
} from '../data/homepage'
import { markerName } from '../data/markers'
import { panelPriceLabel } from '../lib/panelPrice'
import { GradeBadge } from '../components/GradeBadge'
import { useSeo, SITE } from '../lib/seo'

const START_PATHS = [
  {
    to: '/understand/labs-in-hand-no-context',
    title: 'I have lab results',
    body: 'Read your report in order and see how timing and the lab’s own reference ranges affect interpretation.',
    cta: 'Read the results guide',
    tool: { to: '/tools/results-worksheet', label: 'Prepare a clinician worksheet' },
  },
  {
    to: '/compare',
    title: 'I’m comparing tests',
    body: 'Compare two panels by markers, collection method, and listed price including required fees.',
    cta: 'Compare hormone panels',
    tool: { to: '/tools/panel-completeness', label: 'Check which markers a panel covers' },
  },
  {
    to: '/tools/timing-prep',
    title: 'I’m getting ready for a test',
    body: 'Make a checklist of timing and collection details to confirm with your lab or clinician.',
    cta: 'Open the timing and prep checklist',
  },
  {
    to: '/understand#marker-reference',
    title: 'I want to look up a marker',
    body: 'Find plain-language descriptions of common hormone markers and what can affect their results.',
    cta: 'Browse the marker reference',
  },
]

const LISTING_EXAMPLE = DATA_IS_PLACEHOLDER
  ? undefined
  : PANELS.find(({ id, affiliate }) => id === 'quest-total-t' && !affiliate)

const TOPIC_SIZES = '(min-width: 72rem) 336px, (min-width: 48rem) 30vw, calc(100vw - 4.5rem)'

function ListingReviewFigure() {
  const listing = LISTING_EXAMPLE

  return (
    <div className="flex min-w-0 flex-col bg-card p-4 sm:p-5">
      <BiomarkerShowcaseCard
        motif="rhythm" example="totalTestosterone"
        artwork={{ slot: 'lab-listing-review', height: 675, legacy: { height: 600 } }}
        sizes="(min-width: 72rem) 470px, (min-width: 48rem) 40vw, calc(100vw - 4rem)"
        wide
      />
      {listing && (
        <div className="flex flex-1 flex-col px-1 pb-1 pt-5 sm:px-2">
          <p className="text-sm font-medium text-brand-dark">Example from our comparison</p>
          <p className="mt-1 font-serif text-2xl font-semibold leading-tight text-ink">{listing.name}</p>
          <p className="mt-1 text-sm text-ink-muted">{PROVIDERS[listing.providerId].name}</p>
          <dl className="my-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-line py-3 text-sm">
            <div>
              <dt className="text-ink-muted">Listed total</dt>
              <dd className="font-semibold text-ink">{panelPriceLabel(listing)}</dd>
              {listing.requiredFeeUsd ? (
                <dd className="text-ink-muted">Includes ${listing.requiredFeeUsd} required fee</dd>
              ) : null}
            </div>
            <div>
              <dt className="text-ink-muted">Collection</dt>
              <dd className="text-ink">{listing.collection}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Markers shown</dt>
              <dd className="text-ink">{listing.markers.map(markerName).join(', ')}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Last checked</dt>
              <dd className="text-ink"><time dateTime={listing.lastVerified}>{listing.lastVerified}</time></dd>
            </div>
          </dl>
          <a href={listing.sourceUrl} className="mt-auto self-start py-2 text-sm font-semibold text-brand-dark underline underline-offset-4">
            Check the seller’s listing
          </a>
        </div>
      )}
    </div>
  )
}

export function Home() {
  useSeo({
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: SITE.name,
          url: SITE.url,
          description: SITE.defaultDescription,
        },
        {
          '@type': 'MedicalWebPage',
          name: SITE.defaultTitle,
          url: SITE.url + '/',
          description: SITE.defaultDescription,
          audience: { '@type': 'MedicalAudience', audienceType: 'Patient' },
          disclaimer:
            'Educational information, not medical advice. Hormone results do not diagnose a condition. Discuss them with a licensed clinician.',
        },
        {
          '@type': 'FAQPage',
          mainEntity: HOME_FAQ.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        },
      ],
    },
  })
  return (
    <>
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-7 px-4 py-8 sm:py-11 lg:grid-cols-[1.03fr_1fr] lg:gap-14 lg:py-12">
          <div>
            <p className="mb-4 text-sm font-semibold text-brand-dark">
              Independent guides and panel comparisons
            </p>
            <h1 className="max-w-[18ch] text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-[1.02] text-ink">
              Make sense of your{' '}
              <span className="italic text-brand-dark">lab testing options.</span>
            </h1>
            <p className="mt-5 max-w-reading text-lg leading-relaxed text-ink-soft">
              Compare hormone panels by coverage and price, and learn what blood biomarkers and genetic tests can tell you.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/compare#panel-filters"
                onClick={() => track('Home hero CTA click', { action: 'compare-panels' })}
                className="rounded-full bg-brand px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                Compare panels &amp; prices
              </Link>
              <Link
                to="/understand/labs-in-hand-no-context"
                onClick={() => track('Home hero CTA click', { action: 'read-results' })}
                className="rounded-full border border-control px-5 py-3 font-semibold text-ink transition-colors hover:bg-card"
              >
                Help me read my results
              </Link>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-ink-muted">
              Unconfirmed fees are labeled. Each listing links to its source.{' '}
              <Link to="/methodology" className="font-semibold text-brand-dark underline underline-offset-4">
                How we verify listings
              </Link>
            </p>
          </div>
          <BiomarkerShowcaseCard
            motif="rhythm" example="freeTestosterone"
            artwork={{
              slot: 'hormone-report-review',
              height: 900,
              alt: HOME_HERO_IMAGE_ALT,
              legacy: { height: 800, alt: HOME_HERO_IMAGE_ALT },
            }}
            sizes="(min-width: 72rem) 524px, (min-width: 64rem) 46vw, calc(100vw - 2rem)"
            priority
          />
        </div>
      </section>

      <Page className="pt-8! lg:pt-10!">
        <section aria-labelledby="testing-topics">
          <h2 id="testing-topics" className="mb-6 text-3xl font-semibold">Hormone, blood and genetic testing</h2>
          <div className="grid gap-5 md:grid-cols-3">
            <Card as="article" className="flex min-w-0 flex-col">
              <BiomarkerShowcaseCard
                motif="rhythm" example="estradiol"
                artwork={{ slot: 'hormone-panel-overview', fallbackSlot: 'perimenopause-comparison', height: 675, legacy: { height: 600 } }}
                sizes={TOPIC_SIZES} wide
              />
              <h3 className="mt-5 text-2xl font-semibold">Hormone panels</h3>
              <p className="mt-2 flex-1 text-ink-soft">Compare markers, collection methods, and listed prices across tests.</p>
              <Link to="/compare" className="mt-4 self-start font-semibold text-brand-dark underline underline-offset-4">Compare hormone panels</Link>
            </Card>
            <Card as="article" className="flex min-w-0 flex-col">
              <BiomarkerShowcaseCard
                motif="blood" example="apob"
                artwork={{ slot: 'metabolic-biomarkers', height: 675 }}
                sizes={TOPIC_SIZES} wide
              />
              <h3 className="mt-5 text-2xl font-semibold">Blood biomarkers</h3>
              <p className="mt-2 flex-1 text-ink-soft">Understand markers often discussed with broader blood work, from blood sugar to cholesterol and ApoB.</p>
              <Link to="/metabolic" className="mt-4 self-start font-semibold text-brand-dark underline underline-offset-4">Explore metabolic markers</Link>
            </Card>
            <Card as="article" className="flex min-w-0 flex-col">
              <BiomarkerShowcaseCard
                motif="dna" example="mthfr"
                artwork={{ slot: 'genetic-testing', height: 675 }}
                sizes={TOPIC_SIZES} wide
              />
              <h3 className="mt-5 text-2xl font-semibold">Genetic testing</h3>
              <p className="mt-2 flex-1 text-ink-soft">See what consumer reports list, what they can miss, and how to read one beside hormone results.</p>
              <Link to="/genetic-testing" className="mt-4 self-start font-semibold text-brand-dark underline underline-offset-4">Read the genetic report guide</Link>
            </Card>
          </div>
        </section>

        <PanelComparisonPreview />

        <section className="mt-12" aria-labelledby="start-heading">
          <h2 id="start-heading" className="mb-5 text-2xl font-semibold text-ink">What brings you here?</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {START_PATHS.map(({ to, title, body, cta, tool }) => (
              <Card key={to} className="flex flex-col border-t-2 border-t-brand">
                <h3 className="font-serif text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-2 flex-1 text-ink-soft">{body}</p>
                <Link to={to} className="mt-4 font-semibold text-brand-dark underline underline-offset-4">
                  {cta}
                </Link>
                {tool && (
                  <Link to={tool.to} className="mt-2 text-sm text-brand-dark hover:underline">
                    {tool.label}
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </section>

        <ChecklistCapture />

        <section className="mt-16">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold text-ink">Hormone testing guides</h2>
            <Link to="/understand" className="text-sm font-medium text-brand-dark hover:underline">
              All guides
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {HOME_GUIDES.map((a) => (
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

        <section className="mt-16" aria-labelledby="home-faq-heading">
          <h2 id="home-faq-heading" className="text-2xl font-semibold text-ink">Common questions</h2>
          <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
            {HOME_FAQ.map(({ question, answer }) => (
              <details key={question} className="px-4 py-3">
                <summary className="cursor-pointer font-semibold text-ink">{question}</summary>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="why-trust"
          className="mt-16 overflow-hidden rounded-3xl border border-editorial bg-editorial"
        >
          <div className="grid md:grid-cols-[1.2fr_1fr]">
            <div className="p-6 sm:p-9 lg:p-12">
              <h2 id="why-trust" className="font-serif text-4xl font-semibold leading-tight text-white">
                Why trust this site?
              </h2>
              <p className="mt-3 max-w-lg leading-relaxed text-paper">
                We organize direct-to-consumer hormone tests so you can see what’s included,
                what it costs, and where to order before choosing a seller.
              </p>
              <dl className="mt-6 divide-y divide-white/15 border-y border-white/15">
                <div className="py-3">
                  <dt className="font-semibold text-white">See what you’re paying for</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-paper">
                    Compare included markers, collection methods, and listed prices with required fees.
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-white">Go directly to the source</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-paper">
                    Each comparison shows when we last checked it and links to the seller’s listing,
                    where you can confirm availability and order.
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="font-semibold text-white">Know how links are funded</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-paper">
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
            <ListingReviewFigure />
          </div>
        </section>
      </Page>
    </>
  )
}
