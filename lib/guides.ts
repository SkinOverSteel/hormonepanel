import { createProcessor } from '@mdx-js/mdx'
import { readFileSync, readdirSync } from 'node:fs'
import { z } from 'zod'
import { editorialNames } from '../data/providers'
import { reviewers } from '../data/reviewers'
import { supplementalSources, SOURCES, type SourceId } from '../data/sources'
import { guideFrontmatter, reviewDate, splitContent } from './content'

const directory = 'content/understand'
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

export function readGuide(file: string) {
  const { header, body } = splitContent(readFileSync(file, 'utf8'))
  const data = guideFrontmatter.parse(header)
  if (file !== directory + '/' + data.slug + '.mdx') throw Error('Guide slug does not match ' + file)
  const reviewer = reviewers.find((r) => r.id === data.reviewer)
  const reviewed = reviewer ? reviewDate(file, reviewer.id) : null
  const { headings, sources } = guideIndex(body)
  const supplemental = supplementalSources[data.slug] ?? []
  return {
    data,
    body,
    reviewer,
    reviewed,
    headings,
    supplemental,
    sources: [...sources, ...supplemental],
  }
}
export type GuidePage = ReturnType<typeof readGuide>

export function listGuides() {
  const guides = readdirSync(directory)
    .filter((filename) => filename.endsWith('.mdx'))
    .map((filename) => readGuide(directory + '/' + filename))
    .sort((a, b) => a.data.position - b.data.position)
  const routes = new Set(guides.map((g) => '/understand/' + g.data.slug))
  for (const { data } of guides) {
    for (const link of data.links) {
      if (!routes.has(link.href) || link.href === '/understand/' + data.slug)
        throw Error('Invalid related guide on ' + data.slug + ': ' + link.href)
    }
  }
  return guides
}
