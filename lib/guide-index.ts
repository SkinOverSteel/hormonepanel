import { createProcessor } from '@mdx-js/mdx'
import { z } from 'zod'
import { editorialNames } from '../data/providers'
import { SOURCES, type SourceId } from '../data/sources'

const processor = createProcessor()
type Root = ReturnType<typeof processor.parse>
type Node = Root | Root['children'][number]

// Derive the navigation and numbered references from the same MDX the reader sees.
export function guideIndex(body: string) {
  const headings: { id: string; text: string; level: 'h2' | 'h3' }[] = []
  const sources = new Set<SourceId>()
  function visit(node: Node) {
    if (node.type === 'mdxJsxTextElement' || node.type === 'mdxJsxFlowElement') {
      const attr = (key: string) => {
        const value = node.attributes.find((a) => a.type === 'mdxJsxAttribute' && a.name === key)
        if (!value || value.type !== 'mdxJsxAttribute' || typeof value.value !== 'string')
          throw Error('Missing ' + key + ' on ' + node.name)
        return value.value
      }
      switch (node.name) {
        case 'h2':
        case 'h3': {
          const id = attr('id')
          const title = node.children[0]
          if (headings.some((h) => h.id === id) || node.children.length !== 1 || title?.type !== 'text')
            throw Error('Expected a unique anchor and plain heading text at ' + id)
          headings.push({ id, text: title.value, level: node.name })
          break
        }
        case 'Cite': {
          const id = attr('id')
          if (!Object.hasOwn(SOURCES, id)) throw Error('Unknown citation ' + id)
          sources.add(id as SourceId)
          break
        }
        case 'Partner':
          if (!Object.hasOwn(editorialNames, attr('id'))) throw Error('Unknown partner')
          break
        case 'Evidence':
          z.enum(['A', 'B', 'C', 'D']).parse(attr('grade'))
          break
        case 'Callout':
          z.enum(['key', 'note', 'caution']).parse(attr('tone'))
          break
        default:
          throw Error('Unknown guide component ' + node.name)
      }
    }
    if ('children' in node) node.children.forEach(visit)
  }
  visit(processor.parse(body))
  return { headings, sources: [...sources] }
}
