import type { ArticleBlock } from '../data/types'
import { GRADE_META } from '../data/types'
import { Callout } from './ui'
import { GradeBadge } from './GradeBadge'

export function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="prose-reading">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return <p key={i}>{b.text}</p>
          case 'h2':
            return <h2 key={i}>{b.text}</h2>
          case 'h3':
            return <h3 key={i}>{b.text}</h3>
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
                {b.text}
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
                  <p className="m-0 font-serif text-base text-ink">{b.claim}</p>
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
