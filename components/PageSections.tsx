import { ArrowRight, Plus } from 'lucide-react'
import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'
import { getMarker } from '../data/ranges'
import type { ContentPage } from '../lib/content'
import { sitePath } from '../lib/paths'

function Ranges({ ids }: { ids: string[] }) {
  return (
    <section id="ranges">
      <h2>Reference ranges</h2>
      <p>Use the interval printed on your report. A dash means a sourced interval is unavailable.</p>
      <table>
        <thead>
          <tr>
            <th>Marker</th>
            <th>Unit</th>
            <th>Range</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {ids.map(getMarker).map((m) => (
            <tr key={m.id}>
              <th scope="row">{m.name}</th>
              <td>{m.unit ?? '—'}</td>
              <td>{m.refLow !== null && m.refHigh !== null ? m.refLow + '–' + m.refHigh : '—'}</td>
              <td>
                {m.source ? (
                  <a href={m.source.url}>
                    {m.source.label} ({m.source.population})
                  </a>
                ) : (
                  '—'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export async function PageSections({ page }: { page: ContentPage }) {
  const { body, data, reviewer, reviewed } = page
  // Only repository-owned MDX is compiled, at static generation time.
  const { default: Body } = await evaluate(body, runtime)
  return (
    <div className="reading">
      <section>
        <Body />
      </section>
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
        {data.links.map((link) => (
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
