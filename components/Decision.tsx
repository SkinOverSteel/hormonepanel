import { ArrowRight, ArrowUpRight, Check, X, Minus, BadgeCheck, MapPinOff } from 'lucide-react'
import { sitePath } from '../lib/paths'
import type { PageData } from '../lib/content'
import { getOffer, offers, offerUrl, displayTotal, type Offer } from '../data/offers'
import { getPanel } from '../data/panels'
import { dollars, effectiveCost } from '../lib/money'

export function Availability({ offer }: { offer: Offer }) {
  return (
    <span className="availability">
      <MapPinOff size={13} aria-hidden />
      {offer.outOfStock && 'Out of stock · '}
      {offer.states
        ? (offer.states.kind === 'travel' ? 'Travel from ' : 'Excludes ') +
          offer.states.regions.join(', ')
        : 'State availability —'}
    </span>
  )
}

export function OfferDetails({ offer, slug, label }: { offer: Offer; slug: string; label: string }) {
  const panel = getPanel(offer.id)
  return (
    <>
      {slug === 'quiz' && (
        <a className="button quiz-start" href="#questions">
          Start quiz →
        </a>
      )}
      <p className="disclosure">
        {slug === 'quiz' && 'Example only. '}
        {offer.affiliate
          ? 'Paid link. We may earn a commission.'
          : 'Unpaid link. We earn no commission.'}
      </p>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3>{panel.name}</h3>
          <span className="partner">{offer.partner}</span>
        </div>
        <div className="text-right shrink-0">
          <strong>{displayTotal(offer)}</strong>
          <div className="fees">
            {effectiveCost(offer) === null
              ? 'total unverified'
              : offer.variableDraw
                ? 'standard draw incl.'
                : panel.markerIds.length > 1
                  ? 'panel incl. fees'
                  : 'incl. required fees'}
          </div>
        </div>
      </div>
      <div className="offer-meta">
        <span className="inline-flex items-center gap-1">
          <BadgeCheck aria-hidden size={15} /> Verified
          <time dateTime={offer.lastVerified}>
            {new Date(offer.lastVerified).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              timeZone: 'UTC',
            })}
          </time>
        </span>
        <Availability offer={offer} />
      </div>
      <div className="actions">
        <a
          className={slug === 'quiz' ? 'secondary' : 'button'}
          data-offer={offer.id}
          href={offerUrl(offer, slug)}
          rel={offer.affiliate ? 'sponsored noreferrer' : 'noreferrer'}
        >
          {offer.outOfStock ? 'Check stock' : label} <ArrowUpRight aria-hidden size={18} />
        </a>
        <a className="secondary" href={slug === 'panels' ? '#listings' : '/panels'}>
          See all panels <ArrowRight aria-hidden size={17} />
        </a>
      </div>
    </>
  )
}

function CostAction({ initial, label }: { initial: Offer; label: string }) {
  return (
    <div className="offer calculator" id="calculator">
      <label htmlFor="listing">Choose a test or enter a quote</label>
      <select id="listing" defaultValue={initial.id}>
        <option value="custom">Enter my own quote</option>
        {offers.map((o) => (
          <option key={o.id} value={o.id}>
            {o.partner} · {getPanel(o.id).name}
          </option>
        ))}
      </select>
      <div aria-live="polite">
        {offers.map((o) => (
          <div key={o.id} data-quote={o.id} hidden={o.id !== initial.id}>
            <OfferDetails
              offer={o}
              slug="cost"
              label={
                o.id === initial.id ? label : effectiveCost(o) === null ? 'Check fees' : 'View offer'
              }
            />
            <p className="quote-math">
              {effectiveCost(o) === null
                ? 'Full price or mandatory fees unconfirmed.'
                : dollars(o.price) +
                  ' listed + ' +
                  dollars(o.mandatoryFees) +
                  ' required fees = ' +
                  displayTotal(o)}
            </p>
          </div>
        ))}
      </div>
      <div hidden data-quote="custom">
        <div className="quote-fields">
          <label>
            Price (USD)
            <input
              id="base"
              type="text"
              inputMode="decimal"
              aria-describedby="quote-help"
              autoComplete="off"
            />
          </label>
          <label>
            Required fees (USD)
            <input
              id="fees"
              type="text"
              inputMode="decimal"
              aria-describedby="quote-help"
              autoComplete="off"
            />
          </label>
        </div>
        <p className="quote-total">
          Your total{' '}
          <output htmlFor="base fees" aria-live="polite">
            —
          </output>
        </p>
        <p id="quote-help">Enter both amounts. Use zero only for confirmed included fees.</p>
        <a href="#listings" className="secondary">
          Compare listed totals <ArrowRight size={17} aria-hidden />
        </a>
      </div>
      <noscript>Use the table below for the full cost breakdown.</noscript>
      <script defer src="/cost-cta.js" />
    </div>
  )
}

export function Decision({ data, slug }: { data: PageData; slug: string }) {
  const { decision, cta } = data
  const offer = cta.offerId ? getOffer(cta.offerId) : null
  const rows = [
    { label: 'Order', Icon: Check, text: decision.order },
    { label: 'Skip', Icon: X, text: decision.skip },
    { label: 'Only if', Icon: Minus, text: decision.onlyIf },
  ]
  return (
    <section id="decision" aria-labelledby="decision-title" className="decision">
      <div className="criteria">
        <h2 id="decision-title">{decision.question}</h2>
        <dl>
          {rows.map(({ label, Icon, text }) => (
            <div key={label}>
              <dt>
                <Icon aria-hidden size={17} strokeWidth={2.5} />
                {label}
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        {slug === 'cost' && (
          <p className="quote-tip">
            Have a quote from your lab? Choose “Enter my own quote” to add up the price and required
            fees. Your numbers stay in this browser.
          </p>
        )}
      </div>
      {offer && slug === 'cost' ? (
        <CostAction initial={offer} label={cta.label} />
      ) : (
        <div className="offer">
          {offer ? (
            <OfferDetails offer={offer} slug={slug} label={cta.label} />
          ) : (
            <>
              <p className="disclosure">No matching offer in our catalog.</p>
              <h3>Check your lab order</h3>
              <p className="offer-meta">Total — · Partner — · Verified —</p>
              <div className="actions">
                <a href={sitePath(data.next.href)} className="button">
                  {cta.label}
                  <ArrowRight size={17} aria-hidden />
                </a>
                <a className="secondary" href="/panels">
                  See all panels <ArrowRight size={17} aria-hidden />
                </a>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  )
}
