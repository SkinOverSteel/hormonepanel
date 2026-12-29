import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { atlas, atlasPath } from '../../data/atlas'
import { SOURCES } from '../../data/sources'
import { PANELS } from '../data/panels'
import { PROVIDERS } from '../data/providers'
import { Card, Page, PageHeader } from '../components/ui'
import { Availability } from '../components/PanelDetails'
import { method } from '../lib/comparison'
import { panelPriceLabel } from '../lib/panelPrice'
import { useSeo } from '../lib/seo'
import { NotFound } from './NotFound'

const link = 'font-medium text-brand-dark underline decoration-brand-light underline-offset-4'
const heading = 'mb-3 font-serif text-2xl font-semibold text-ink'
const normalize = (value: string) => value.toLowerCase().replace(/[\s-]/g, '')

export function Atlas() {
  useSeo({
    title: 'Biomarker atlas · Hormone, thyroid and metabolic tests',
    description: 'Look up blood tests by name or abbreviation. Explore collection details, related markers, evidence sources and panels that list each test.',
    path: '/markers',
  })
  const [term, setTerm] = useState('')
  const results = atlas.filter(m => normalize(m.name + ' ' + m.short + ' ' + m.id).includes(normalize(term)))
  return (
    <Page>
      <PageHeader eyebrow="Test reference" title="Biomarker atlas"
        lead="Start with a name on your report. See what the lab measured, what to check about the sample and where the marker appears." />
      <label className="block max-w-reading text-sm font-medium">
        Search by name or abbreviation
        <input type="search" value={term} onChange={e => setTerm(e.target.value)}
          placeholder="Try FT4, SHBG or fasting insulin" className="mt-2 block min-h-12 w-full rounded-lg border border-control bg-surface px-4 text-base" />
      </label>
      <p className="mt-2 text-sm text-ink-muted" role="status">{results.length} of {atlas.length} profiles</p>
      {[...new Set(results.map(m => m.group))].map(group => (
        <section key={group} className="mt-9">
          <h2 className={heading}>{group}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.filter(m => m.group === group).map(m => (
              <Link key={m.id} to={atlasPath(m.id)} className="rounded-xl border border-line bg-card p-5 hover:border-brand focus-visible:outline-brand">
                <span className="flex justify-between text-sm font-semibold text-brand-dark">{m.short}<span aria-hidden="true">↗</span></span>
                <span className="mt-3 block font-serif text-xl font-semibold text-ink">{m.name}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-8"><Link className={link} to="/understand#marker-reference">See the full marker glossary</Link></p>
    </Page>
  )
}

export function Profile() {
  const { id } = useParams()
  const entry = atlas.find(m => m.id === id)
  return entry ? <MarkerPage entry={entry} /> : <NotFound />
}

function MarkerPage({ entry }: { entry: (typeof atlas)[number] }) {
  const { id, name, short, overview, collection, related, source, publisher } = entry
  const isIndex = id === 'homa-ir'
  const panels = PANELS.filter(p => isIndex
    ? ['fasting-insulin', 'fasting-glucose'].every(input => p.markers.includes(input))
    : p.markers.includes(id))
  useSeo({ title: name + ' · Sample, methods and panels', description: overview, path: atlasPath(id), type: 'article' })
  return (
    <Page>
      <Link to="/markers" className={link}>← Biomarker atlas</Link>
      <div className="mt-7">
        <PageHeader eyebrow={entry.group + ' / ' + short} title={name} lead={overview} />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.2fr]">
        <section>
          <h2 className={heading}>Reading the report</h2>
          <p className="leading-relaxed text-ink-soft">{collection}</p>
          <Link to="/tools/timing-prep" className={link + ' mt-4 inline-block'}>Plan your collection</Link>
          <h2 className={heading + ' mt-8'}>Related markers</h2>
          <div className="flex flex-wrap gap-2">
            {atlas.filter(m => related.includes(m.id)).map(m => (
              <Link key={m.id} to={atlasPath(m.id)} className="rounded-lg border border-line bg-surface p-3 text-sm font-medium text-brand-dark">{m.name}</Link>
            ))}
          </div>
          <h2 className={heading + ' mt-8'}>Sources</h2>
          <a href={source} className={link}>{publisher}{publisher === 'MedlinePlus' && ' · ' + name}</a>
          {['total-t', 'free-t'].includes(id) && (
            <p className="mt-3"><a className={link} href={SOURCES['testosterone-guideline'].url}>Endocrine Society · Testosterone testing in men</a></p>
          )}
        </section>
        <Card as="article">
          <h2 className={heading}>{isIndex ? 'Panels with both inputs' : 'Panels listing this marker'}</h2>
          {isIndex && <p className="mb-3 text-sm">These listings do not establish that the lab reports HOMA-IR.</p>}
          {!panels.length && <p>We have no matching panel in the current comparison. Check the test name with your lab.</p>}
          <ul className="divide-y divide-line">
            {panels.map(p => (
              <li key={p.id} className="py-4 text-sm">
                <p className="text-ink-muted">{PROVIDERS[p.providerId].name} · {p.lastVerified}</p>
                <Link to={'/compare?panel=' + p.id + '#listing-' + p.id} className={link + ' text-base'}>{p.name}</Link>
                <p className="mt-2">{panelPriceLabel(p)} · {p.collection}</p>
                <p>{isIndex ? 'Glucose and insulin' : method(p, id) === 'Listed' ? 'Method unconfirmed here' : method(p, id)}</p>
                <p className="mt-1 text-ink-muted"><Availability panel={p} region="" /></p>
              </li>
            ))}
          </ul>
          <Link to="/compare#panel-filters" className={link + ' mt-4 inline-block'}>Compare all panels</Link>
        </Card>
      </div>
    </Page>
  )
}
