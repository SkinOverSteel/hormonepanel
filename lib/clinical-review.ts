import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { globSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'
import { GRADE_META } from '../src/data/types'
import { comparisons } from '../data/comparisons'
import { MARKERS } from '../data/glossary'
import { catalogListings } from '../data/listings'
import { editorialNames } from '../data/providers'
import { displayRange, homaContext, ranges } from '../data/ranges'
import { reviewers } from '../data/reviewers'
import { SOURCES, supplementalSources } from '../data/sources'
import { guideIndex } from './guide-index'

const read = (file: string) => readFileSync(file, 'utf8')
const fields = z.object({
  reviewer: z.string().nullable(),
  markerIds: z.array(z.string()),
  cta: z.object({ offerId: z.string().nullable() }).passthrough(),
}).passthrough()

function templates(section: string, detail: boolean) {
  const files = ['data/panels.ts', 'app/layout.tsx', 'components/ClinicalPage.tsx', 'components/Decision.tsx',
    'lib/decision-client.ts', 'lib/fees.ts', 'components/PageSections.tsx', 'components/Schema.tsx', 'scripts/static-html.ts']
  if (section === 'home') return [...files, 'app/page.tsx', 'components/Home.tsx', 'public/search-cta.js']
  if (section === 'understand')
    return [...files, 'app/understand/[slug]/page.tsx', 'components/GuideBody.tsx', 'lib/guides.ts', 'lib/guide-index.ts']
  files.push('app/(catalog)/layout.tsx')
  if (section === 'site') return [...files, 'app/(catalog)/[info]/page.tsx']
  files.push('app/(catalog)/' + section + (detail ? '/[slug]' : '') + '/page.tsx')
  if (section === 'cost') files.push('lib/cost-cta.ts')
  if (section === 'quiz') files.push('components/Quiz.tsx', 'lib/quiz.ts', 'lib/quiz-candidates.ts', 'lib/quiz-client.ts')
  if (section === 'quiz' || section === 'compare')
    return [...files, 'components/SelectionPage.tsx', 'lib/selection.ts']
  return [...files, 'components/Catalog.tsx', 'lib/catalog.ts']
}

// Only include fields consumed by the directory, never another page's review or price date.
function directory(section: string) {
  if (section !== 'home' && section !== 'compare') return
  const paths = section === 'home' ? globSync('content/understand/*.mdx').sort()
    : comparisons.map(pair => 'content/compare/' + pair.slug + '.mdx')
  return paths.map(path => {
    const { heading, slug, entryPoint, position, readMinutes } = parse(read(path).split(/^---\r?$/m)[1]!)
    return section === 'home' ? { heading, slug, entryPoint, position, readMinutes } : { path, heading }
  })
}

// Hash resolved records instead of importing or executing code from historical commits.
export function clinicalFingerprint(file: string, header: unknown, body: string, readTemplate = read) {
  const data = fields.parse(header)
  const [, section, name] = file.slice(0, -4).split('/')
  if (!section || !name) throw Error('Invalid page path ' + file)
  const detail = name !== 'index'
  const markers = new Set(data.markerIds)
  const guide = section === 'understand'
  const sources = guide ? [...guideIndex(body).sources, ...(supplementalSources[name] ?? [])] : []
  const pairs = comparisons.filter(pair =>
    (section === 'compare' && (!detail || pair.slug === name)) ||
    (section === 'panels' && [pair.left, pair.right].includes(name)))
  const listings = catalogListings.filter(row =>
    row.id === data.cta.offerId || section === 'home' || section === 'cost' ||
    ((section === 'quiz' || (section === 'panels' && !detail)) && row.markers.length > 1) ||
    (section === 'tests' && (row.markers.includes(name) || row.calculationFor === name)) ||
    pairs.some(pair => pair.left === row.id || pair.right === row.id))
    .map(({ id, providerId, name, collection, markers, calculationFor }) =>
      ({ id, providerId, name, collection, markers, calculationFor }))
  const allMarkers = section === 'home' || section === 'quiz' || (section === 'tests' && !detail)
  const inputs = {
    file, body, data: { ...data, lastVerified: undefined },
    credentials: reviewers.filter(r => r.id === data.reviewer || file === 'content/site/reviewers.mdx'),
    intervals: ranges.filter(row => markers.has(row.id)).map(row => [row, displayRange(row)]),
    context: markers.has('homa-ir') ? homaContext : undefined,
    glossary: MARKERS.filter(row => allMarkers || markers.has(row.id)),
    sources: sources.map(id => [id, SOURCES[id]]),
    evidence: guide ? [GRADE_META, editorialNames] : undefined,
    listings, pairs, directory: !detail || section === 'home' ? directory(section) : undefined,
    templates: templates(section, detail).map(path => [path, readTemplate(path)]),
  }
  return createHash('sha256').update(JSON.stringify(inputs)).digest('hex')
}

export function reviewedDate(file: string, id: string, digest: string, cwd = process.cwd()) {
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  if (git('rev-parse', '--is-shallow-repository') !== 'false')
    throw Error('Clinical review requires full Git history')
  if (git('status', '--porcelain', '--', file)) throw Error('Uncommitted page ' + file)
  // Later verification-date commits can retain the original approval only for identical clinical inputs.
  const [revision, date, ...trailers] = git('log', '-1', '--grep=^Clinical-Review:',
    '--format=%H%n%cs%n%(trailers:only,unfold)', '--', file).split('\n')
  const reviews = trailers.filter(line => /^Clinical-Review:/i.test(line))
  const records = trailers.filter(line => line.startsWith('Clinical-Fingerprint: ' + file + ' '))
  if (!revision || !date || reviews.length !== 1 || reviews[0] !== 'Clinical-Review: ' + id)
    throw Error('Missing or ambiguous Clinical-Review for ' + file)
  if (records.length !== 1 || records[0] !== 'Clinical-Fingerprint: ' + file + ' ' + digest)
    throw Error('Missing or changed clinical fingerprint for ' + file)
  // Do not silently resurrect a retired approval after a draft/revert cycle.
  const later = git('log', '--format=%H', revision + '..HEAD', '--', file)
  if (later) {
    const withoutDate = (commit: string) => git('show', commit + ':' + file)
      .replace(/^lastVerified: \d{4}-\d{2}-\d{2}$/m, 'lastVerified:')
    const approved = withoutDate(revision)
    for (const commit of later.split('\n')) {
      if (withoutDate(commit) !== approved) throw Error('New page review required for ' + file)
    }
  }
  return date
}
