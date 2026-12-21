import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const manifestFile = 'release-manifest.json'
const sha = (value: Buffer | string) => createHash('sha256').update(value).digest('hex')

export function cleanRevision(cwd = process.cwd()) {
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  if (git('rev-parse', '--is-shallow-repository') !== 'false')
    throw Error('Release requires full Git history')
  if (git('status', '--porcelain', '--untracked-files=all'))
    throw Error('Release requires a clean checkout')
  return git('rev-parse', '--verify', 'HEAD')
}

// The manifest lives outside both public roots. Include every file, including hidden assets.
export function snapshot(cwd = process.cwd()) {
  const revision = cleanRevision(cwd)
  const files: [string, string][] = []
  function visit(path: string) {
    const absolute = join(cwd, path)
    const stat = lstatSync(absolute)
    if (stat.isDirectory()) {
      for (const name of readdirSync(absolute).sort()) visit(path + '/' + name)
    } else if (stat.isFile() && stat.nlink === 1) {
      files.push([path, sha(readFileSync(absolute))])
    } else throw Error('Unsafe release entry ' + path)
  }
  for (const dir of ['out', 'dist']) {
    visit(dir)
    if (!files.some(([path]) => path === dir + '/index.html')) throw Error('Missing ' + dir + ' index')
  }
  return JSON.stringify({ version: 1, revision, files }, null, 2) + '\n'
}

export function seal(candidate: string, cwd = process.cwd()) {
  if (candidate !== snapshot(cwd)) throw Error('Checkout or artifacts changed during validation')
  writeFileSync(join(cwd, manifestFile), candidate, { flag: 'wx', mode: 0o600 })
  return sha(candidate)
}

export function verifyManifest(pin: string | undefined, cwd = process.cwd()) {
  if (!pin || !/^[a-f0-9]{64}$/.test(pin)) throw Error('Missing approved HP_RELEASE_SHA256')
  const manifest = readFileSync(join(cwd, manifestFile), 'utf8')
  if (sha(manifest) !== pin) throw Error('Release manifest does not match approved digest')
  if (manifest !== snapshot(cwd)) throw Error('Release revision or artifact mismatch')
}

export function verifyProduction() {
  verifyManifest(process.env.HP_RELEASE_SHA256)
  // Repeat time-sensitive and clinical gates even when starting the identical artifact later.
  for (const args of [['lint:publish'], ['readiness', '--publish', '--no-report']])
    execFileSync('pnpm', args, { stdio: 'inherit' })
  verifyManifest(process.env.HP_RELEASE_SHA256)
}
