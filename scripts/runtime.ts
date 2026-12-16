import { createHash } from 'node:crypto'
import { globSync, lstatSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative } from 'node:path'
import { isIP } from 'node:net'
import { z } from 'zod'
import { origin } from '../lib/paths'

export function storage(env: Record<string, string | undefined>, production: boolean) {
  function location(path?: string) {
    if (!path && !production) return ':memory:'
    if (!path || !isAbsolute(path)) throw Error('Set absolute HP_EMAIL_DB and HP_METRICS_DB paths')
    const parent = realpathSync(dirname(path))
    const target = join(parent, basename(path))
    if (!relative(realpathSync('.'), target).startsWith('../'))
      throw Error('Store private data outside the checkout')
    if (production && statSync(parent).mode & 0o077)
      throw Error('Use a private database directory (0700)')
    const file = lstatSync(target, { throwIfNoEntry: false })
    if (file && (!file.isFile() || file.nlink !== 1 || (production && file.mode & 0o077)))
      throw Error('Use a private regular database file without links')
    return target
  }
  const email = location(env.HP_EMAIL_DB)
  const counters = location(env.HP_METRICS_DB)
  if (email === counters && email !== ':memory:') throw Error('Use separate database files')
  const days = z.coerce.number().int().positive().max(36500)
  return { email, counters, retention: production ? days.parse(env.HP_RETENTION_DAYS) : null }
}

// TLS terminates on the local reverse proxy. It must overwrite X-Real-IP.
// Never use forwarded chains or store addresses with the event or access records.
export function requestPolicy(production: boolean, port: number) {
  const clients = new Map<string, number>()
  if (production)
    setInterval(() => {
      clients.clear()
    }, 60_000).unref()
  return (from: string | undefined, ip: string | string[] | undefined, email: boolean) => {
    if (!production)
      return from === 'http://localhost:' + port || from === 'http://127.0.0.1:' + port ? 0 : 403
    if (from !== origin || typeof ip !== 'string' || !isIP(ip)) return 403
    const key = (email ? 'email/' : 'events/') + ip
    const count = clients.get(key) ?? 0
    if ((!count && clients.size >= 50_000) || count >= (email ? 10 : 240)) return 429
    clients.set(key, count + 1)
    return 0
  }
}

export function securityPolicy(production: boolean) {
  const styles = new Set<string>()
  const files = globSync('out/**/*.html')
  if (!files.includes('out/index.html')) throw Error('Run pnpm build before starting')
  for (const file of files) {
    const html = readFileSync(file, 'utf8')
    if (
      production &&
      file !== 'out/404.html' &&
      (html.includes('noindex') || !html.includes('"reviewedBy"') || !html.includes('"lastReviewed"'))
    )
      throw Error('Refusing to serve an unreviewed export')
    for (const match of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
      const hash = createHash('sha256').update(match[1]!).digest('base64')
      styles.add("'sha256-" + hash + "'")
    }
  }
  return (
    "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; style-src 'self' " +
    Array.from(styles).join(' ')
  )
}
