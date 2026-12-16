import { ArrowRight, ArrowUpRight, Check, X, Minus, BadgeCheck, MapPinOff } from 'lucide-react'
import type { PageData } from '../lib/content'
import { getOffer, offerUrl, displayTotal, type Offer } from '../data/offers'
import { getPanel } from '../data/panels'
import { sitePath } from '../lib/paths'

export function Availability({ offer }: { offer: Offer }) {
  return (
    <span className="availability">
      <MapPinOff size={13} aria-hidden />
      {offer.states ? 'Unavailable in ' + offer.states.unavailable.join(', ') : 'State availability —'}
    </span>
  )
}

export function Decision({ data, slug }: { data: PageData; slug: string }) {
  const { decision, cta } = data
  const offer = getOffer(cta.offerId)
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
      </div>
      <div className="offer">
        <p className="disclosure">
          {offer.affiliate
            ? 'Paid link. We may earn a commission.'
            : 'Unpaid link. We earn no commission.'}
        </p>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3>{getPanel(cta.offerId).name}</h3>
            <span className="partner">{offer.partner}</span>
          </div>
          <div className="text-right shrink-0">
            <strong>{displayTotal(offer)}</strong>
            <div className="fees">incl. required fees</div>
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
            className="button"
            data-offer={offer.id}
            href={offerUrl(offer, slug)}
            rel={offer.affiliate ? 'sponsored noreferrer' : 'noreferrer'}
          >
            {cta.label} <ArrowUpRight aria-hidden size={18} />
          </a>
          <a className="secondary" href={sitePath('/compare')}>
            See all panels <ArrowRight aria-hidden size={17} />
          </a>
        </div>
      </div>
    </section>
  )
}
