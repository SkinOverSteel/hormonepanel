import { readFileSync } from 'node:fs'
import { reviewers } from '../data/reviewers'
import { catalogFrontmatter, reviewDate, splitContent } from './content'

export const infoPages = ['about', 'reviewers', 'methodology', 'disclosures', 'genetic-testing']
export function sitePage(slug: string) {
  if (slug !== 'home' && !infoPages.includes(slug)) throw Error('Unknown site page')
  const file = slug === 'home' ? 'content/home/index.mdx' : 'content/site/' + slug + '.mdx'
  const { header, body } = splitContent(readFileSync(file, 'utf8'))
  const data = catalogFrontmatter.parse(header)
  if (data.stage === 'unmatched') throw Error('Missing example offer')
  const reviewer = reviewers.find((r) => r.id === data.reviewer)
  return { data, body, reviewer, reviewed: reviewer ? reviewDate(file, reviewer.id) : null }
}
export function siteMeta(slug: string) {
  const { data } = sitePage(slug)
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: slug === 'home' ? '/' : '/' + slug },
    robots: data.stage === 'published' ? undefined : { index: false, follow: false },
  }
}
