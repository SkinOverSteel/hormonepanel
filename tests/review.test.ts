import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { it, expect } from 'vitest'
import { reviewDate } from '../lib/content'

it('binds the page trailer to its reviewed tree, including staged and untracked inputs', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'review-test-'))
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid',
      '-c', 'commit.gpgsign=false', ...args], { cwd })
  const write = (path: string) => writeFileSync(join(cwd, path), 'fixture')
  const check = () => reviewDate('page.mdx', 'fixture', cwd)
  try {
    git('init', '-q')
    write('page.mdx')
    git('add', '.')
    git('commit', '-m', 'Fixture', '-m', 'Clinical-Review: fixture')
    const date = check()
    expect(() => reviewDate('page.mdx', 'other', cwd)).toThrow(/trailer|Clinical-Review/)
    write('other.mdx')
    git('add', '.')
    git('commit', '-m', 'Independent page')
    expect(check()).toBe(date)
    mkdirSync(join(cwd, 'data'))
    write('data/ranges.ts')
    expect(check).toThrow(/ranges.ts/)
    git('add', '.')
    expect(check).toThrow(/ranges.ts/)
    mkdirSync(join(cwd, 'components'))
    write('components/PageSections.tsx')
    write('data/sources.ts')
    git('add', '.')
    git('commit', '-m', 'Shared changes', '-m', 'Clinical-Review: fixture')
    expect(check).toThrow(/PageSections.tsx[\s\S]*ranges.ts[\s\S]*sources.ts/)
  } finally {
    rmSync(cwd, { recursive: true })
  }
})
