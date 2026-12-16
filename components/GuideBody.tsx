import type { ReactNode } from 'react'
import { evaluate } from '@mdx-js/mdx'
import * as runtime from 'react/jsx-runtime'
import { ArrowUpRight, BookOpen, Clock3 } from 'lucide-react'
import { GRADE_META, type EvidenceGrade } from '../src/data/types'
import { editorialNames } from '../data/providers'
import { SOURCES, type SourceId } from '../data/sources'
import { offers, offerUrl } from '../data/offers'
import type { GuidePage } from '../lib/guides'
import { origin, sitePath } from '../lib/paths'
import { Availability } from './Decision'

function SectionLinks({ headings }: Pick<GuidePage, 'headings'>) {
  return (
    <>
      {headings.map((h) => (
        <a key={h.id} className={h.level} href={'#' + h.id}>
          {h.text}
        </a>
      ))}
      <a href="#sources">Sources</a>
      <a href="#ranges">Reference ranges</a>
      <a href="#faq">Frequently asked questions</a>
    </>
  )
}

export function GuideNavigation({ page }: { page: GuidePage }) {
  const { data } = page
  return (
    <aside className="guide-index">
      <nav aria-label="On this page">
        <h2>
          <BookOpen size={18} aria-hidden />
          On this page
        </h2>
        <SectionLinks headings={page.headings} />
      </nav>
      <details className="grade-key">
        <summary>Overall guide evidence: {GRADE_META[data.grade].label}</summary>
        <p>{GRADE_META[data.grade].blurb}</p>
        <a href={sitePath('/methodology#grading')}>How we grade A–D</a>
      </details>
    </aside>
  )
}

function Sources({ page }: { page: GuidePage }) {
  const { data, sources } = page
  return (
    <section className="sources" id="sources">
      <h2>Sources</h2>
      {page.supplemental.length > 0 && (
        <p>
          Supplemental reading added during migration. These references were absent from the original
          article.{!page.reviewed && ' Clinical review is pending.'}
        </p>
      )}
      {!sources.length && <p>—</p>}
      <ol>
        {sources.map((id) => {
          const source = SOURCES[id]
          const offer = offers.find((o) => o.url === source.url)
          return (
            <li key={id} id={'source-' + id}>
              <span>{source.publisher}</span>
              <a
                data-offer={offer?.id}
                href={offer ? offerUrl(offer, data.slug) : source.url}
                rel={offer?.affiliate ? 'sponsored noreferrer' : 'noreferrer'}
              >
                {source.title}
                <ArrowUpRight aria-hidden size={14} />
              </a>
              {offer && <Availability offer={offer} />}
            </li>
          )
        })}
      </ol>
      <details>
        <summary>Cite this guide</summary>
        <p>
          hormonepanel. “{data.heading}” Updated {data.updated}. {origin}/understand/{data.slug}
        </p>
      </details>
    </section>
  )
}

function Evidence({ grade, children }: { grade: EvidenceGrade; children: ReactNode }) {
  return (
    <div className="evidence" data-grade={grade}>
      <p>{children}</p>
      <small>
        Grade {grade} — {GRADE_META[grade].blurb}
      </small>
    </div>
  )
}
function Callout({ tone, children }: { tone: 'key' | 'note' | 'caution'; children: ReactNode }) {
  return (
    <aside className="guide-note" data-tone={tone}>
      <p>{children}</p>
    </aside>
  )
}
function Partner({ id }: { id: keyof typeof editorialNames }) {
  return editorialNames[id]
}

export async function GuideBody({ page }: { page: GuidePage }) {
  const { data, sources } = page
  const { default: Body } = await evaluate(page.body, runtime)
  function Cite({ id }: { id: SourceId }) {
    const number = sources.indexOf(id) + 1
    return (
      <sup>
        <a href={'#source-' + id} aria-label={'Source ' + number + ', ' + SOURCES[id].title}>
          [{number}]
        </a>
      </sup>
    )
  }
  return (
    <>
      <div className="guide-meta">
        <span className="grade-label">
          {data.grade} · {GRADE_META[data.grade].label}
        </span>
        <span>
          <Clock3 size={15} aria-hidden />
          {data.readMinutes} min read
        </span>
        <span>
          Updated <time dateTime={data.updated}>{data.updated}</time>
        </span>
      </div>
      <p className="guide-category">{data.entryPoint}</p>
      <p className="guide-summary">{data.description}</p>
      <details className="mobile-index">
        <summary>On this page</summary>
        <nav aria-label="Guide sections">
          <SectionLinks headings={page.headings} />
        </nav>
      </details>
      <section className="guide-copy" aria-label="Article">
        <Body components={{ Evidence, Callout, Partner, Cite }} />
      </section>
      {data.planning && (
        <section>
          <h2>Before you book</h2>
          <p>{data.planning}</p>
        </section>
      )}
      <Sources page={page} />
    </>
  )
}
