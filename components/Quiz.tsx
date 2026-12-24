import { bundles } from '../lib/catalog'
import { getOffer } from '../data/offers'
import { catalogListings } from '../data/listings'
import { isCatalogMarker } from '../data/catalogMarkers'
import { MARKERS } from '../data/glossary'

const states =
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY'.split(
    ' ',
  )
const candidates = bundles
  .filter((p) => !getOffer(p.id).outOfStock)
  .map((panel) => {
    const offer = getOffer(panel.id)
    return {
      id: panel.id,
      markers: panel.calculationFor ? [...panel.markerIds, panel.calculationFor] : panel.markerIds,
      home: catalogListings.find((p) => p.id === panel.id)!.collection.startsWith('at-home'),
      priced: panel.effectiveCost() !== null,
      excluded: offer.states?.kind === 'excluded' ? offer.states.regions : [],
      travel: offer.states?.kind === 'travel' ? offer.states.regions : [],
    }
  })
const markers = MARKERS.filter((m) => isCatalogMarker(m.id)).map(
  (m) => [m.id, m.id === 'homa-ir' ? 'HOMA-IR calculation inputs' : m.name] as const,
)
const any = ['any', 'No preference'] as const
const questions = [
  ['Which marker must the panel include?', markers],
  ['Which other marker do you need?', [['any', 'No other required marker'], ...markers]],
  ['Which collection method works for you?', [any, ['lab', 'At a lab'], ['home', 'At home']]],
  [
    'Do you need a confirmed total?',
    [
      ['known', 'Yes, include all mandatory fees'],
      ['any', 'I can check fees with the seller'],
    ],
  ],
  ['Which state or territory are you in?', [['any', 'Prefer not to say'], ...states.map((s) => [s, s])]],
] as const
export function Quiz() {
  return (
    <section
      className="quiz-box"
      id="questions"
      data-options={JSON.stringify(candidates)}
      aria-label="Panel finder"
    >
      <noscript>
        <style>{'#match{display:none}'}</style>
        Enable JavaScript to match a panel or <a href="/panels">browse the directory</a>.
      </noscript>
      <form id="match">
        <p className="eyebrow" aria-live="polite" id="progress">
          Question 1 of 5
        </p>
        {questions.map(([prompt, choices], i) => (
          <div key={prompt} hidden={i !== 0}>
            <label htmlFor={'q' + i}>{prompt}</label>
            <select id={'q' + i} required disabled={i !== 0} defaultValue="">
              <option value="" disabled>
                Choose an answer
              </option>
              {choices.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {i === 4 && (
              <label className="travel-choice" hidden>
                <input type="checkbox" id="travel" />
                Include labs that require travel to another state for collection
              </label>
            )}
          </div>
        ))}
        <div hidden id="gate">
          <h2>Your match is ready</h2>
          <p>
            Enter your email to open the panel page. We collect the address for access only. Your choices
            stay on this device. No newsletter or marketing.
          </p>
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            placeholder="you@example.com"
            autoComplete="email"
            disabled
            required
            maxLength={254}
          />
          <p role="alert"></p>
        </div>
        <div hidden id="none" tabIndex={-1}>
          <h2>No matching bundle</h2>
          <p>
            None of the listed panels meets every requirement. Review the individual tests or change a
            preference.
          </p>
          <a href="/tests" className="secondary">
            Browse tests →
          </a>
        </div>
        <div className="quiz-actions">
          <button type="button" className="secondary" id="back" hidden>
            ← Back
          </button>
          <button className="button" type="submit">
            Next →
          </button>
        </div>
      </form>
      <p>
        Five questions. Email required only to open a match.{' '}
        <a href="/panels">Browse all panels without email</a>.
      </p>
      {bundles.map((p) => (
        <a hidden key={p.id} data-result={p.id} href={'/panels/' + p.id}>
          {p.name}
        </a>
      ))}
      <script defer src="/quiz.js" />
    </section>
  )
}
