import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { manifestFile, seal, snapshot, verifyManifest } from '../scripts/artifacts'

it('pins both exports to the tested Git revision and rejects untrusted or changed files', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'artifact-test-'))
  const git = (...args: string[]) => execFileSync('git', [
    '-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid',
    '-c', 'commit.gpgsign=false', ...args,
  ], { cwd })
  const write = (path: string, content: string) => writeFileSync(join(cwd, path), content)
  try {
    git('init', '-q')
    write('.gitignore', 'out/\ndist/\n' + manifestFile + '\n')
    git('add', '.')
    git('commit', '-m', 'Fixture')
    for (const dir of ['out', 'dist']) {
      mkdirSync(join(cwd, dir))
      write(dir + '/index.html', dir)
    }
    write('out/quiz.js', 'original')
    const candidate = snapshot(cwd)
    write('out/quiz.js', 'modified')
    expect(() => seal(candidate, cwd)).toThrow(/during validation/)
    write('out/quiz.js', 'original')
    const pin = seal(candidate, cwd)
    const verify = () => verifyManifest(pin, cwd)
    expect(verify).not.toThrow()
    expect(() => verifyManifest(undefined, cwd)).toThrow(/HP_RELEASE_SHA256/)
    write(manifestFile, candidate + ' ')
    expect(verify).toThrow(/digest/)
    write(manifestFile, candidate)
    write('out/index.html', 'stale')
    expect(verify).toThrow(/mismatch/)
    write('out/index.html', 'out')
    write('out/.hidden', 'extra')
    expect(verify).toThrow(/mismatch/)
    unlinkSync(join(cwd, 'out/.hidden'))
    symlinkSync('../dist/index.html', join(cwd, 'out/link'))
    expect(verify).toThrow(/Unsafe/)
    unlinkSync(join(cwd, 'out/link'))
    unlinkSync(join(cwd, 'dist/index.html'))
    expect(verify).toThrow(/Missing dist/)
    write('dist/index.html', 'dist')
    write('source.ts', 'changed')
    expect(verify).toThrow(/clean checkout/)
    git('add', '.')
    git('commit', '-m', 'New build revision')
    expect(verify).toThrow(/mismatch/)
  } finally {
    rmSync(cwd, { recursive: true })
  }
})
