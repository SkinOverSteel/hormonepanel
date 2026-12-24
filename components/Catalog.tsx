import { ArrowRight, ArrowUpRight, ArrowLeft, FlaskConical, Clock3, ReceiptText } from 'lucide-react'
import { isCatalogMarker } from '../data/catalogMarkers'
import { MARKERS, MARKERS_BY_ID } from '../data/glossary'
import { catalogListings as listings } from '../data/listings'
import { getPanel, panels, type Panel } from '../data/panels'
import { locationSources, feeSources, getOffer, offerUrl } from '../data/offers'
import { displayTotal, dollars } from '../lib/money'
import { year } from '../lib/content'
import { bundles, matchingPanels, readCatalog } from '../lib/catalog'
import { ClinicalPage } from './ClinicalPage'
import { WORKSHEET_HREF, WORKSHEET_LABEL } from '../lib/fees'
import { sitePath } from '../lib/paths'
import { Availability } from './Decision'

const sections = { panels: 'Hormone panels', tests: 'Lab tests', cost: 'Testing costs' }
const groups = {
  androgens: 'Androgens',
  binding: 'Binding proteins',
  estrogens: 'Reproductive hormones',
  pituitary: 'Pituitary hormones',
  thyroid: 'Thyroid',
  adrenal: 'Adrenal hormones',
  metabolic: 'Metabolic and other tests',
}
function ListingTable({ items, slug }: { items: Panel[]; slug: string }) {
  if (!items.length) return null
  return (
    <section id="listings" className="catalog-section">
      <div className="section-title">
        <h2>
          {slug === 'cost'
            ? 'Prices and mandatory fees'
            : slug === 'panels'
              ? 'Browse panels'
              : slug === 'homa-ir'
                ? 'Tests for both calculation inputs'
                : 'Tests that include this marker'}
        </h2>
        {slug !== 'cost' && (
          <a className="secondary" href="/cost">
            Cost calculator <ArrowRight size={17} aria-hidden />
          </a>
        )}
      </div>
      <p className="disclosure">
        {items.some((item) => getOffer(item.id).affiliate)
          ? 'We may earn a commission on paid links.'
          : 'Unpaid links. We earn no commission.'}{' '}
        Totals cover the full listing. “Unknown” means the price or a required fee is unconfirmed.
      </p>
      {slug === 'cost' && (
        <p className="disclosure">
          Labcorp OnDemand includes <a href={feeSources.collection}>standard collection</a> and{' '}
          <a href={feeSources.ordering}>ordering provider services</a> in the listed price. Residents of{' '}
          {getOffer('labcorp-total-t').states?.regions.join(', ')} can buy a test but must{' '}
          <a href={locationSources.labcorp}>travel for collection</a>.{' '}
          <a href={locationSources.quest}>Quest Health excludes</a>{' '}
          {getOffer('quest-total-t').states?.regions.join(', ')} from lab testing.
        </p>
      )}
      <div className="catalog-list">
        {items.map((item) => {
          const offer = getOffer(item.id)
          const single = item.markerIds.length === 1
          const name =
            single && slug === item.markerIds[0] ? (
              item.name
            ) : (
              <a href={single ? '/tests/' + item.markerIds[0] + '#' + item.id : '/panels/' + item.id}>
                {item.name}
                <ArrowRight size={16} aria-hidden />
              </a>
            )
          return (
            <article key={item.id} id={item.id} className="catalog-row">
              <div className="row-name">
                <span>{offer.partner}</span>
                <h3>{name}</h3>
                <small>
                  {single ? 'Single marker' : item.markerIds.length + ' listed markers'} ·{' '}
                  {listings.find((l) => l.id === item.id)?.collection}
                </small>
              </div>
              <div className="row-verified">
                <small>
                  Verified <time dateTime={offer.lastVerified}>{offer.lastVerified}</time>
                </small>
                <Availability offer={offer} />
              </div>
              <div className="row-total">
                <b>{displayTotal(offer)}</b>
                <small>
                  {item.effectiveCost() === null ? (
                    <a href={sitePath(WORKSHEET_HREF)}>{WORKSHEET_LABEL}</a>
                  ) : (
                    dollars(offer.price) +
                    ' + ' +
                    dollars(offer.mandatoryFees) +
                    (offer.variableDraw ? ' standard draw' : ' fees')
                  )}
                </small>
              </div>
              <a
                className="secondary"
                data-offer={item.id}
                href={offerUrl(offer, slug)}
                rel={offer.affiliate ? 'sponsored noreferrer' : 'noreferrer'}
                aria-label={'View ' + item.name + ' at ' + offer.partner}
              >
                {offer.outOfStock
                  ? 'Check stock'
                  : offer.affiliate
                    ? 'Paid link'
                    : item.effectiveCost() === null
                      ? 'Check fees'
                      : 'View offer'}
                <ArrowUpRight aria-hidden size={17} />
              </a>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function MarkerDirectory() {
  return (
    <section className="catalog-section" id="markers">
      <div className="section-title">
        <h2>Browse by marker</h2>
        <a className="secondary" href="/cost">
          Compare costs <ArrowRight aria-hidden size={16} />
        </a>
      </div>
      <div className="marker-groups">
        {Object.entries(groups).map(([key, name]) => (
          <div key={key}>
            <h3>{name}</h3>
            {MARKERS.filter((m) => m.group === key && isCatalogMarker(m.id)).map((m) => (
              <a key={m.id} href={'/tests/' + m.id}>
                {m.name}
                <ArrowRight aria-hidden size={16} />
              </a>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

function PanelContents({ id }: { id: string }) {
  const panel = getPanel(id)
  const listing = listings.find((l) => l.id === id)!
  const offer = getOffer(id)
  const total = panel.effectiveCost()
  return (
    <section className="catalog-section panel-inventory">
      <div>
        <h2>What’s included</h2>
        <p className="disclosure">
          These are the markers we could match to our directory. Check the full lab order for additional
          measurements.
        </p>
        <ul>
          {panel.markerIds.map((key) => {
            const marker = MARKERS_BY_ID[key]!
            const body = (
              <span>
                <b>{marker.name}</b>
                <small>{marker.measures || 'Guide pending review.'}</small>
              </span>
            )
            return (
              <li key={key}>
                {isCatalogMarker(key) ? (
                  <a href={'/tests/' + key}>
                    {body}
                    <ArrowRight size={17} aria-hidden />
                  </a>
                ) : (
                  body
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <aside>
        <h3>
          <ReceiptText size={21} aria-hidden />
          Cost breakdown
        </h3>
        <dl>
          <div>
            <dt>Listed price</dt>
            <dd>{dollars(total === null ? null : offer.price)}</dd>
          </div>
          <div>
            <dt>Mandatory fees</dt>
            <dd>{dollars(total === null ? null : offer.mandatoryFees)}</dd>
          </div>
          <div>
            <dt>Effective cost</dt>
            <dd>{displayTotal(offer)}</dd>
          </div>
        </dl>
        <p>
          {total === null
            ? 'We cannot confirm the full amount. ' + offer.feeNote
            : offer.mandatoryFees === 0 || offer.variableDraw
              ? listing.priceNote
              : 'The total includes mandatory fees. Optional services are excluded.'}
        </p>
        {offer.variableDraw && (
          <p>
            <a href={feeSources.ulta}>Collection fee policy</a> ·{' '}
            <a href={locationSources.ulta}>Location restrictions</a>
          </p>
        )}
        <a className="secondary" href="/cost">
          Compare costs <ArrowRight size={16} aria-hidden />
        </a>
        <p className="fact">
          <FlaskConical size={17} aria-hidden />
          {listing.collection}
        </p>
        <p className="fact">
          <Clock3 size={17} aria-hidden />
          {listing.turnaround}
        </p>
      </aside>
    </section>
  )
}

export function Catalog({ section, id }: { section: keyof typeof sections; id?: string }) {
  const path = section + (id ? '/' + id : '')
  const page = readCatalog(path)
  const marker = section === 'tests' && id ? MARKERS_BY_ID[id] : null
  const heading = (
    <div className="catalog-heading">
      <div>
        {id && (
          <a className="catalog-back" href={'/' + section}>
            <ArrowLeft size={15} aria-hidden />
            All {sections[section].toLowerCase()}
          </a>
        )}
        <h1>
          <span className="eyebrow">
            {year}{' '}
            {section === 'cost' ? 'price guide' : section === 'panels' ? 'panel guide' : 'test guide'}
          </span>
          {page.data.heading}
        </h1>
      </div>
      <img loading="lazy" src="/images/serum-384.webp" width="384" height="307" alt="" />
    </div>
  )
  return (
    <article className={'catalog ' + section}>
      <ClinicalPage
        path={'/' + path}
        page={page}
        heading={heading}
        parents={id ? [{ name: sections[section], href: '/' + section }] : []}
      >
        {section === 'cost' && <ListingTable items={panels} slug="cost" />}
        {section === 'panels' &&
          (id ? <PanelContents id={id} /> : <ListingTable items={bundles} slug="panels" />)}
        {section === 'tests' && !id && <MarkerDirectory />}
        {marker && (
          <>
            <section className="catalog-section marker-facts">
              <div>
                <h2>What it measures</h2>
                <p>{marker.measures}</p>
              </div>
              <div>
                <h2>Why check it?</h2>
                <p>{marker.why}</p>
              </div>
              <div>
                <h2>What affects interpretation?</h2>
                <p>{marker.caveat}</p>
              </div>
            </section>
            <ListingTable items={matchingPanels(marker.id)} slug={marker.id} />
          </>
        )}
      </ClinicalPage>
    </article>
  )
}
