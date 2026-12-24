import { comparisons } from '../data/comparisons'
import { GuideBody } from './GuideBody'
import type { GuidePage } from '../lib/guides'
import { ArrowRight, Plus } from 'lucide-react'
import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'
import { homaContext, ranges, displayRange } from '../data/ranges'
import type { ContentPage } from '../lib/content'
import { isCatalogMarker } from '../data/catalogMarkers'
import { sitePath } from '../lib/paths'

function Ranges({ ids }: { ids: string[] }) {
  return (
    <section id="ranges">
      <h2>Reference ranges</h2>
      <p>
        These examples apply to the group and test listed in each row. Your lab may use a different
        method. Use the interval on your own report. A dash means no verified interval is available.
      </p>
      <table className="range-grid">
        <thead>
          <tr>
            <th>Marker and group</th>
            <th>Interval</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {ids
            .flatMap((id) => ranges.filter((m) => m.id === id))
            .map((m) => {
              const citation = m.source
              return (
                <tr key={m.id + (m.source?.population ?? '')}>
                  <th scope="row">
                    {isCatalogMarker(m.id) ? <a href={'/tests/' + m.id}>{m.name}</a> : m.name}
                    <small>{m.source?.population}</small>
                  </th>
                  <td>
                    {displayRange(m)}
                    <small>{m.unit}</small>
                  </td>
                  <td>{citation ? <a href={citation.url}>{citation.label}</a> : '—'}</td>
                </tr>
              )
            })}
        </tbody>
      </table>
      {ids.includes('homa-ir') && (
        <p>
          The HOMA-IR example is an estimated 95% reference interval for a selected study population. It
          does not diagnose insulin resistance. See the <a href={homaContext.url}>{homaContext.label}</a>
          .
        </p>
      )}
    </section>
  )
}

async function MdxBody({ body }: { body: string }) {
  const { default: Body } = await evaluate(body, runtime)
  return (
    <section>
      <Body />
    </section>
  )
}

export function PageSections({ page, path }: { page: ContentPage | GuidePage; path: string }) {
  const pair = comparisons.find(({ left, right }) =>
    path === '/panels/' + left || path === '/panels/' + right,
  )
  const planning = []
  if (pair) planning.push({ href: '/compare/' + pair.slug, label: 'Compare these panel options' })
  if (path.startsWith('/tests/'))
    planning.push({ href: '/tools/timing-prep', label: 'Plan specimen timing and preparation' })
  if (path.startsWith('/understand/'))
    planning.push({ href: '/tools/results-worksheet', label: 'Organize existing results for a visit' })
  if (path.startsWith('/panels/') || path.startsWith('/compare/'))
    planning.push({ href: '/tools/panel-completeness', label: 'Check panel coverage and low-yield extras' })
  const { body, data, reviewer, reviewed } = page
  return (
    <div className="reading">
      {'headings' in page ? <GuideBody page={page} /> : <MdxBody body={body} />}
      <Ranges ids={data.markerIds} />
      <section id="faq">
        <h2>Frequently asked questions</h2>
        {data.faq.map(({ question, answer }) => (
          <details key={question}>
            <summary>
              {question} <Plus size={20} aria-hidden />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <div className="byline">
        <p>
          Clinical reviewer <b>{reviewer ? reviewer.name + ', ' + reviewer.credentials : '—'}</b>
        </p>
        <p>Reviewed: {reviewed ? <time dateTime={reviewed}>{reviewed}</time> : '—'}</p>
      </div>
      <nav aria-label="Related links">
        {[...data.links, ...planning.filter(({ href }) =>
          data.next.href !== href && !data.links.some((link) => link.href === href),
        )].map((link) => (
          <a href={sitePath(link.href)} key={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <a className="button" href={sitePath(data.next.href)}>
        {data.next.label}
        <ArrowRight size={18} aria-hidden />
      </a>
    </div>
  )
}
