import { SOURCES, type SourceId } from '../data/sources'

/** Numbered references. ArticleBody citations link to these anchors. */
export function SourceList({ ids }: { ids: SourceId[] }) {
  return (
    <section id="sources" aria-labelledby="sources-heading" className="mt-10 scroll-mt-24 border-t border-line pt-6">
      <h2 id="sources-heading" className="font-serif text-2xl font-semibold text-ink">Sources</h2>
      <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-ink-soft">
        {ids.map((id) => (
          <li key={id} id={`source-${id}`} className="scroll-mt-24 pl-1">
            <span className="block text-ink-muted">{SOURCES[id].publisher}</span>
            <a href={SOURCES[id].url} className="font-medium text-brand-dark underline underline-offset-4">
              {SOURCES[id].title}
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
