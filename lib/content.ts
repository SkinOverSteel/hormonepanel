import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'
import { offers } from '../data/offers'
import { ranges } from '../data/ranges'
import { reviewers } from '../data/reviewers'

export const year = new Date().getUTCFullYear()
const text = z.string().trim().min(1)
const link = z.strictObject({
  label: text,
  href: text.regex(/^\/(?!\/)[a-z0-9/#-]*$/),
})
export function isFresh(date: string, now = Date.now()) {
  const days = Math.floor((now - Date.parse(date)) / 86400000)
  return days >= 0 && days <= 90
}

const fields = z.strictObject({
  title: text.max(60).endsWith(' | hormonepanel').includes(String(year)),
  heading: text,
  description: text,
  decision: z.strictObject({ question: text, order: text, skip: text, onlyIf: text }),
  cta: z.strictObject({ label: text, offerId: text }),
  lastVerified: z.iso.date().refine((date) => isFresh(date), 'Verification must be within 90 days'),
  markerIds: z.array(text.refine((id) => ranges.some((m) => m.id === id), 'Unknown marker')).min(1),
  faq: z
    .array(z.strictObject({ question: text, answer: text }))
    .min(3)
    .max(5),
  reviewer: text.refine((id) => reviewers.some((r) => r.id === id), 'Unknown reviewer'),
  links: z
    .array(link)
    .min(3)
    .refine((links) => new Set(links.map((l) => l.href)).size >= 3, 'Provide three distinct links'),
  next: link,
})
function matchesOffer(page: { cta: { offerId: string }; lastVerified: string }) {
  return offers.some((o) => o.id === page.cta.offerId && o.lastVerified === page.lastVerified)
}
const offerMessage = 'CTA must reference a real offer and its actual verification date'
export const frontmatter = fields
  .refine(matchesOffer, offerMessage)
  .refine(
    (page) =>
      page.markerIds.every((id) =>
        ranges.some((m) => m.id === id && m.source && (m.refLow !== null || m.refHigh !== null)),
      ),
    'Published pages require a sourced interval for each listed marker',
  )
const draft = fields.extend({ reviewer: z.null() })
const draftFields = draft.refine(matchesOffer, offerMessage)

const guideMetadata = {
  slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  position: z.number().int().positive(),
  entryPoint: text,
  planning: text.optional(),
  grade: z.enum(['A', 'B', 'C', 'D']),
  readMinutes: z.number().int().positive(),
  updated: z.iso.date(),
}
export const guideFrontmatter = z.discriminatedUnion('stage', [
  draftFields.safeExtend({ ...guideMetadata, stage: z.literal('seed') }),
  frontmatter.safeExtend({ ...guideMetadata, stage: z.literal('published') }),
])
// No-match previews may link to a planning tool, never to an unrelated seller.
export const catalogFrontmatter = z.discriminatedUnion('stage', [
  draftFields.safeExtend({ stage: z.literal('draft') }),
  draft.extend({
    stage: z.literal('unmatched'),
    cta: z.strictObject({ label: text, offerId: z.null() }),
    lastVerified: z.null(),
  }),
  frontmatter.safeExtend({ stage: z.literal('published') }),
])
export type PageData =
  | z.infer<typeof catalogFrontmatter>
  | z.infer<typeof frontmatter>
  | z.infer<typeof draftFields>

export function splitContent(raw: string) {
  const split = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]+)$/.exec(raw)
  if (!split?.[1] || !split[2]?.trim()) throw Error('Expected YAML frontmatter and an MDX body')
  // Catalog IDs in typed references can contain a seller's name.
  const prose = split[1].replace(/^\s*(?:offerId|href):\s*(?:\/panels\/)?[a-z0-9-]+$/gm, '')
  const copy = (prose + '\n' + split[2]).toLowerCase()
  if (
    offers.some(
      (o) => copy.includes(o.partner.toLowerCase()) || copy.includes(new URL(o.url).hostname),
    ) ||
    /\$\s*\d|\b\d+(?:\.\d+)?\s*usd\b/i.test(raw) ||
    /\d\s*[-–]\s*\d+(?:\.\d+)?\s*(?:ng|pg|mg|nmol|pmol|miu|iu|u)(?:\/| per )/i.test(raw)
  ) {
    throw Error('Keep seller names, offer links, prices and marker intervals in data/*.ts')
  }
  return { header: parse(split[1]) as unknown, body: split[2] }
}

export function parseContent(raw: string, draft = false) {
  const { header, body } = splitContent(raw)
  return { data: (draft ? draftFields : frontmatter).parse(header), body }
}

// A general edit or build date cannot attest to a medical review.
export function reviewDate(file: string, id: string, cwd = process.cwd()) {
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  if (git('rev-parse', '--is-shallow-repository') !== 'false')
    throw Error('Clinical review requires full Git history')

  // Treat shared modules as units. A page trailer never approves another page.
  const inputs = [file, 'data', 'components', 'app', 'lib', 'scripts/static-html.ts', 'public/search-cta.js']
  if (file === 'content/home/index.mdx') inputs.push('content/understand')
  const dirty = git('status', '--porcelain', '--untracked-files=all', '--', ...inputs)
  if (dirty) throw Error('Unreviewed changes affecting ' + file + ': ' + dirty)
  const [revision, date, ...reviewers] = git(
    'log',
    '-1',
    '--format=%H%n%cs%n%(trailers:key=Clinical-Review,valueonly)',
    '--',
    file,
  ).split('\n')
  if (!revision || !date || reviewers.length !== 1 || reviewers[0] !== id)
    throw Error('Latest content commit needs Clinical-Review: ' + id)
  // Compare trees, including changes merged from a parallel branch regardless of dates.
  const changed = git('diff', '--name-only', revision, 'HEAD', '--', ...inputs)
  if (changed) throw Error('Clinical dependencies changed since review of ' + file + ': ' + changed)
  return date
}

export function readContent(file: string) {
  const { data, body } = parseContent(readFileSync(file, 'utf8'), file.startsWith('drafts/'))
  const reviewer = reviewers.find((r) => r.id === data.reviewer)
  const reviewed = reviewer ? reviewDate(file, reviewer.id) : null
  return { data, body, reviewer, reviewed }
}
export type ContentPage = Omit<ReturnType<typeof readContent>, 'data'> & { data: PageData }
