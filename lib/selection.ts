import { readFileSync } from 'node:fs'
import { comparisons } from '../data/comparisons'
import { getPanel } from '../data/panels'
import { getOffer } from '../data/offers'
import { catalogFrontmatter, isFresh, reviewDate, splitContent } from './content'
import { reviewers } from '../data/reviewers'
import { assertWorksheetForIncompleteFees } from './catalog'
import { z } from 'zod'

export const selectionPaths = ['quiz', 'compare', ...comparisons.map((p) => 'compare/' + p.slug)]
const verdictSchema = z.tuple([z.string().trim().min(1), z.string().trim().min(1)])
export function selection(path: string) {
  if (!selectionPaths.includes(path)) throw Error('Unknown selection page')
  const file = 'content/' + path + (path.includes('/') ? '' : '/index') + '.mdx'
  const { header, body } = splitContent(readFileSync(file, 'utf8'))
  const pair = comparisons.find((p) => 'compare/' + p.slug === path)
  const { verdict, ...fields } = z
    .object({ verdict: verdictSchema.optional() })
    .passthrough()
    .parse(header)
  const data = catalogFrontmatter.parse(fields)
  if (!data.cta.offerId || Boolean(pair) !== Boolean(verdict))
    throw Error('Expected featured offer and pair-specific verdict')
  if (pair) {
    const ids = [pair.left, pair.right]
    const markers = [...new Set(ids.flatMap((id) => getPanel(id).markerIds))]
    if (
      !ids.includes(data.cta.offerId) ||
      markers.join() !== data.markerIds.join() ||
      ids.some((id) => !isFresh(getOffer(id).lastVerified))
    )
      throw Error('Check comparison markers, offer and verification dates')
  }
  assertWorksheetForIncompleteFees(path, data)
  const reviewer = reviewers.find((r) => r.id === data.reviewer)
  return {
    data,
    body,
    reviewer,
    reviewed: reviewer ? reviewDate(file, reviewer.id) : null,
    pair,
    verdict,
  }
}
export function selectionMeta(path: string) {
  const { data } = selection(path)
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: '/' + path },
    robots: data.stage === 'published' ? undefined : { index: false, follow: false },
  }
}
