import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { it, expect } from 'vitest'
import { clinicalFingerprint, reviewedDate } from '../lib/clinical-review'
import { fingerprint, splitContent } from '../lib/content'
import { ranges } from '../data/ranges'
import { SOURCES } from '../data/sources'
import { catalogListings } from '../data/listings'
import { reviewers } from '../data/reviewers'

const total = 'content/tests/total-t.mdx'
const other = 'content/tests/amh.mdx'

it('scopes intervals and citations to consumers, including changes outside MDX', () => {
  const guide = 'content/understand/labs-in-hand-no-context.mdx'
  const before = [total, other, guide].map(fingerprint)
  const row = ranges.find(r => r.id === 'total-t')!
  const citation = SOURCES['lab-results']
  const { refLow } = row
  const title = citation.title
  try {
    row.refLow = (refLow ?? 0) + 1
    expect(fingerprint(total)).not.toBe(before[0])
    expect(fingerprint(other)).toBe(before[1])
    row.refLow = refLow
    Object.assign(citation, { title: 'Changed fixture' })
    expect(fingerprint(guide)).not.toBe(before[2])
    expect(fingerprint(total)).toBe(before[0])
  } finally {
    row.refLow = refLow
    Object.assign(citation, { title })
  }
})

it('separates commercial updates from clinical claims, panel contents and credentials', () => {
  const { header, body } = splitContent(readFileSync(total, 'utf8'))
  const data = { ...header as object, reviewer: 'fixture' }
  const compute = (changes = {}) => clinicalFingerprint(total, { ...data, ...changes }, body)
  const listing = catalogListings.find(row => row.id === 'quest-total-t')!
  const original = { ...listing }
  const reviewer = { id: 'fixture', name: 'Fixture', credentials: 'Test only' }
  reviewers.push(reviewer)
  try {
    const before = compute()
    listing.priceUsd = 1
    listing.requiredFeeUsd = 0
    expect(compute({ lastVerified: 'changed' })).toBe(before)
    expect(compute({ decision: { skip: 'changed' } })).not.toBe(before)
    listing.markers = ['amh']
    expect(compute()).not.toBe(before)
    Object.assign(listing, original)
    reviewer.credentials = 'Changed fixture'
    expect(compute()).not.toBe(before)
  } finally {
    reviewers.pop()
    Object.assign(listing, original)
  }
})

it('tracks common and route-specific template changes independently of stylesheets', () => {
  const changed = (file: string, input: string) => {
    const { header, body } = splitContent(readFileSync(file, 'utf8'))
    const digest = clinicalFingerprint(file, header, body, path =>
      readFileSync(path, 'utf8') + (path === input ? 'changed' : ''))
    return digest !== fingerprint(file)
  }
  expect(changed(total, 'app/styles.css')).toBe(false)
  expect(changed(total, 'lib/quiz.ts')).toBe(false)
  expect(changed('content/quiz/index.mdx', 'lib/quiz.ts')).toBe(true)
  expect(changed(total, 'components/Decision.tsx')).toBe(true)
  expect(changed(total, 'data/panels.ts')).toBe(true)
})

it('binds one clinical trailer and page digest to full history, retaining date-only refreshes', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'review-test-'))
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid',
      '-c', 'commit.gpgsign=false', ...args], { cwd })
  const write = (value: string) => writeFileSync(join(cwd, 'page.mdx'), value)
  const hash = fingerprint(total)
  const check = () => reviewedDate('page.mdx', 'fixture', hash, cwd)
  const trailer = 'Clinical-Review: fixture\nClinical-Fingerprint: page.mdx ' + hash
  try {
    git('init', '-q')
    write('lastVerified: 2020-01-01\n')
    git('add', '.')
    git('commit', '-m', 'Fixture', '-m', 'Clinical-Review: fixture')
    expect(check).toThrow(/fingerprint/)
    git('commit', '--amend', '-m', 'Fixture', '-m', trailer)
    const date = check()
    expect(() => reviewedDate('page.mdx', 'other', hash, cwd)).toThrow(/Clinical-Review/)
    expect(() => reviewedDate('page.mdx', 'fixture', fingerprint(other), cwd)).toThrow(/fingerprint/)
    writeFileSync(join(cwd, 'style.css'), 'body {}')
    git('add', '.')
    git('commit', '-m', 'Styles only')
    expect(check()).toBe(date)
    write('lastVerified: 2020-01-02\n')
    expect(check).toThrow(/Uncommitted/)
    git('commit', '-am', 'Refresh date')
    expect(check()).toBe(date)
    write('Other content')
    git('commit', '-am', 'Change claims')
    expect(check).toThrow(/review/)
    git('commit', '--amend', '-m', 'Duplicate', '-m', trailer + '\nClinical-Review: fixture')
    expect(check).toThrow(/ambiguous/)
  } finally {
    rmSync(cwd, { recursive: true })
  }
})
