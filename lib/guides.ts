import { guideIndex } from './guide-index'
export { guideIndex }
import { readFileSync, readdirSync } from 'node:fs'
import { reviewers } from '../data/reviewers'
import { supplementalSources } from '../data/sources'
import { guideFrontmatter, reviewDate, splitContent } from './content'
import { assertWorksheetForIncompleteFees } from './catalog'

const directory = 'content/understand'

export function readGuide(file: string) {
  const { header, body } = splitContent(readFileSync(file, 'utf8'))
  const data = guideFrontmatter.parse(header)
  if (file !== directory + '/' + data.slug + '.mdx') throw Error('Guide slug does not match ' + file)
  assertWorksheetForIncompleteFees('understand/' + data.slug, data)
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
