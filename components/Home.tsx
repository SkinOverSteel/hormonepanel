import {
  ArrowRight,
  Search,
  ArrowUpRight,
  FlaskConical,
  Microscope,
  TestTubes,
  BookOpen,
} from 'lucide-react'
import { isCatalogMarker } from '../data/catalogMarkers'
import { MARKERS } from '../data/glossary'
import { getPanel, panels } from '../data/panels'
import { displayTotal, getOffer, offerUrl } from '../data/offers'
import { listGuides } from '../lib/guides'
import { year, type PageData } from '../lib/content'
import { sitePath } from '../lib/paths'
import { Availability } from './Decision'

const guides = listGuides().map((page) => page.data)
const guideUrl = (slug: string) => sitePath('/understand/' + slug)
const popular = [
  ['Testosterone', 'mens-t-vs-broader-panel'],
  ['Thyroid', 'thyroid-and-hormones-together'],
  ['Menopause', 'womens-cycle-perimenopause-panels'],
] as const
const featured = [
  { id: 'quest-menopause', Icon: TestTubes },
  { id: 'marek-base', Icon: FlaskConical },
  { id: 'marek-comprehensive', Icon: Microscope },
]

const index = [
  ...MARKERS.filter((m) => isCatalogMarker(m.id)).map((m) => ({
    label: m.name,
    terms: [m.short, ...(m.aka ?? [])],
    kind: 'Marker',
    href: '/tests/' + m.id,
  })),
  ...panels.map((p) => ({
    label: p.name + ' · ' + getOffer(p.id).partner,
    terms: [p.id],
    kind: 'Test',
    href: p.markerIds.length > 1 ? '/panels/' + p.id : '/tests/' + p.markerIds[0] + '#' + p.id,
  })),
  ...guides.map((a) => ({
    label: a.heading,
    terms: [a.entryPoint],
    kind: 'Guide',
    href: guideUrl(a.slug),
  })),
]

function SearchAction() {
  return (
    <div className="lookup">
      <form role="search" action="#panels" id="lookup">
        <Search aria-hidden size={23} />
        <input
          aria-label="Search tests, markers, or guides"
          type="search"
          autoComplete="off"
          aria-controls="matches"
          placeholder="Search tests or markers…"
        />
        <button className="button" aria-label="Search">
          <ArrowRight size={23} aria-hidden />
        </button>
        <div id="matches" hidden>
          <p role="status" />
          <template>
            {index.map((item) => (
              <a key={item.label + item.terms[0]} href={item.href} data-terms={item.terms.join(' ')}>
                {item.label}
                <span>{item.kind}</span>
              </a>
            ))}
          </template>
        </div>
      </form>
      <div className="popular">
        <span>Popular</span>
        {popular.map(([title, slug]) => (
          <a key={slug} href={guideUrl(slug)}>
            {title}
          </a>
        ))}
      </div>
      <script defer src="/search-cta.js" />
    </div>
  )
}

export function HomeHero({ data }: { data: PageData }) {
  const [title, accent] = data.heading.split(', ')
  return (
    <section className="hero">
      <div>
        <h1>
          <span className="eyebrow">{year} testing guide</span>
          {title}, <em>{accent}</em>
        </h1>
        <p>{data.description}</p>
        <SearchAction />
      </div>
      <img
        src="/images/serum-960.webp"
        alt=""
        width={960}
        height={768}
        decoding="async"
        srcSet="/images/serum-384.webp 384w, /images/serum-960.webp 960w"
        sizes="(max-width: 740px) 28vw, (max-width: 1150px) 42vw, 500px"
      />
    </section>
  )
}

export function HomeDirectory() {
  return (
    <>
      <section id="panels" className="directory">
        <div className="section-title">
          <h2>Popular panels</h2>
          <a className="secondary" href="/panels">
            Compare all panels <ArrowRight aria-hidden size={17} />
          </a>
        </div>
        <p className="disclosure">
          Totals include required fees.{' '}
          {featured.some(({ id }) => getOffer(id).affiliate)
            ? 'We may earn a commission on links marked paid.'
            : 'These links are unpaid.'}
        </p>
        <div className="panel-grid">
          {featured.map(({ id, Icon }) => {
            const panel = getPanel(id)
            const offer = getOffer(id)
            return (
              <article key={id} id={id}>
                <div className="flex items-center justify-between">
                  <Icon aria-hidden size={30} strokeWidth={1.5} />
                  <strong>{displayTotal(offer)}</strong>
                </div>
                <p>{offer.partner}</p>
                <h3>
                  <a href={'/panels/' + id}>{panel.name}</a>
                </h3>
                <span>{panel.markerIds.length} listed markers</span>
                <span>
                  Verified <time dateTime={offer.lastVerified}>{offer.lastVerified}</time>
                </span>
                <Availability offer={offer} />
                <a
                  className="secondary"
                  data-offer={id}
                  rel={offer.affiliate ? 'sponsored noreferrer' : 'noreferrer'}
                  href={offerUrl(offer, 'home')}
                >
                  {offer.affiliate ? 'View panel (paid link)' : 'View panel'}{' '}
                  <ArrowUpRight size={16} aria-hidden />
                </a>
              </article>
            )
          })}
        </div>
      </section>
      <section id="guides" className="directory">
        <div className="section-title">
          <h2>Testing guides</h2>
          <a href={sitePath('/understand')} className="secondary">
            All guides <ArrowRight aria-hidden size={17} />
          </a>
        </div>
        <div className="guide-grid">
          {guides.slice(0, 6).map((a) => (
            <a key={a.slug} href={guideUrl(a.slug)}>
              <BookOpen aria-hidden size={20} />
              <span>
                {a.heading}
                <small>{a.readMinutes} min read</small>
              </span>
              <ArrowRight aria-hidden size={18} />
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
