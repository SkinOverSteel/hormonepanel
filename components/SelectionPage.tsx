import { ArrowUpRight } from 'lucide-react'
import { comparisons } from '../data/comparisons'
import { getPanel } from '../data/panels'
import { displayTotal, getOffer, offerUrl } from '../data/offers'
import { catalogListings } from '../data/listings'
import { isCatalogMarker } from '../data/catalogMarkers'
import { MARKERS_BY_ID } from '../data/glossary'
import { selection } from '../lib/selection'
import { year } from '../lib/content'
import { Availability } from './Decision'
import { ClinicalPage } from './ClinicalPage'
import { Quiz } from './Quiz'

function Table({ page }: { page: ReturnType<typeof selection> }) {
  const pair = page.pair!
  const sides = [pair.left, pair.right].map((id) => ({
    panel: getPanel(id),
    offer: getOffer(id),
    listing: catalogListings.find((p) => p.id === id)!,
  }))
  return (
    <section className="matchup">
      <h2>Side by side</h2>
      <p className="disclosure">
        {sides.some((s) => s.offer.affiliate)
          ? 'We may earn a commission on paid links.'
          : 'Unpaid links. We earn no commission.'}{' '}
        Totals include mandatory fees. “Unknown” means we could not confirm a value.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Panel</th>
            {sides.map(({ panel, offer }) => (
              <th scope="col" key={panel.id}>
                {offer.partner}
                <br />
                <a href={'/panels/' + panel.id}>{panel.name}</a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="verdict">
            <th scope="row">Verdict</th>
            {page.verdict!.map((text) => (
              <td key={text}>{text}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Total cost</th>
            {sides.map(({ offer }) => (
              <td key={offer.id}>
                <strong>{displayTotal(offer)}</strong>
                <br />
                Verified <time>{offer.lastVerified}</time>
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">Collection</th>
            {sides.map(({ listing }) => (
              <td key={listing.id}>{listing.collection}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Availability</th>
            {sides.map(({ offer }) => (
              <td key={offer.id}>
                <Availability offer={offer} />
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">Seller</th>
            {sides.map(({ offer }) => (
              <td key={offer.id}>
                <a
                  className="secondary"
                  data-offer={offer.id}
                  href={offerUrl(offer, pair.slug)}
                  rel={offer.affiliate ? 'sponsored noreferrer' : 'noreferrer'}
                >
                  {offer.outOfStock ? 'Check stock' : offer.affiliate ? 'Paid link' : 'View offer'}{' '}
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              </td>
            ))}
          </tr>
          {page.data.markerIds.map((id) => (
            <tr key={id}>
              <th scope="row">
                {isCatalogMarker(id) ? (
                  <a href={'/tests/' + id}>{MARKERS_BY_ID[id]!.short}</a>
                ) : (
                  MARKERS_BY_ID[id]!.short
                )}
              </th>
              {sides.map(({ panel }) => (
                <td key={panel.id}>{panel.markerIds.includes(id) ? 'Listed' : 'Not listed'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
export function SelectionPage({ path }: { path: string }) {
  const page = selection(path)
  const quiz = path === 'quiz'
  return (
    <article className="catalog selection">
      <ClinicalPage
        path={'/' + path}
        page={page}
        parents={page.pair ? [{ name: 'Compare', href: '/compare' }] : []}
        heading={
          <div className="catalog-heading">
            <h1>
              <span className="eyebrow">
                {year} {quiz ? 'panel finder' : 'panel comparison'}
              </span>
              {page.data.heading}
            </h1>
            <img loading="lazy" src="/images/serum-384.webp" width="384" height="307" alt="" />
          </div>
        }
      >
        {quiz ? (
          <Quiz />
        ) : page.pair ? (
          <Table page={page} />
        ) : (
          <section className="catalog-section">
            <h2>Choose a comparison</h2>
            <div className="marker-groups">
              {comparisons.map((p) => (
                <div key={p.slug}>
                  <h3>{selection('compare/' + p.slug).data.heading}</h3>
                  <a href={'/compare/' + p.slug}>Compare panels →</a>
                </div>
              ))}
            </div>
          </section>
        )}
      </ClinicalPage>
    </article>
  )
}
