import { SOURCES, type SourceId } from '../data/sources'
import type { ArticleBlock } from '../data/types'
import { GRADE_META } from '../data/types'
import { Callout } from './ui'
import { GradeBadge } from './GradeBadge'

export function ArticleBody({ blocks, sourceIds }: { blocks: ArticleBlock[]; sourceIds: SourceId[] }) {
  function citations(ids: SourceId[] = []) {
    return ids.map((id) => (
      <sup key={id} className="ml-1">
        <a href={`#source-${id}`} aria-label={`Source ${sourceIds.indexOf(id) + 1}, ${SOURCES[id].title}`}>
          [{sourceIds.indexOf(id) + 1}]
        </a>
      </sup>
    ))
  }

  return (
    <div className="prose-reading">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return <p key={i}>{b.text}{citations(b.sources)}</p>
          case 'h2':
            return <h2 key={i} id={b.id} className="scroll-mt-24">{b.text}</h2>
          case 'h3':
            return <h3 key={i} id={b.id} className="scroll-mt-24">{b.text}</h3>
          case 'ul':
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ol>
            )
          case 'callout':
            return (
              <Callout key={i} tone={b.tone}>
                {b.text}{citations(b.sources)}
              </Callout>
            )
          case 'grade':
            return (
              <div
                key={i}
                className="my-6 flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-start sm:gap-4"
              >
                <GradeBadge grade={b.grade} size="md" />
                <div>
                  <p className="m-0 font-serif text-base text-ink">{b.claim}{citations(b.sources)}</p>
                  <p className="m-0 mt-1 text-sm text-ink-muted">
                    Grade {b.grade} — {GRADE_META[b.grade].blurb}
                  </p>
                </div>
              </div>
            )
        }
      })}
    </div>
  )
}
