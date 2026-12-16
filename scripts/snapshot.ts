import { chmodSync, mkdirSync, realpathSync, rmSync, statSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative } from 'node:path'
import { backup, DatabaseSync } from 'node:sqlite'
import { storage } from './runtime'

// Copy each database with SQLite's online backup API. The two stores have no
// shared keys or cross-database transactions and may reflect different instants.
export async function snapshot(env: Record<string, string | undefined>, destination?: string) {
  const { email, counters } = storage(env, true)
  if (!destination || !isAbsolute(destination)) throw Error('Provide a new absolute directory path')
  const parent = realpathSync(dirname(destination))
  const folder = join(parent, basename(destination))
  if (!relative(realpathSync('.'), folder).startsWith('../') || statSync(parent).mode & 0o077)
    throw Error('Use a private backup parent outside the checkout')

  // Exclusive creation prevents overwriting a previous backup or the live files.
  mkdirSync(folder, { mode: 0o700 })
  try {
    for (const [source, filename, query] of [
      [email, 'email.sqlite', 'SELECT email, created FROM access LIMIT 0'],
      [counters, 'metrics.sqlite', 'SELECT day, event, total FROM counts LIMIT 0'],
    ] as const) {
      const target = join(folder, filename)
      const live = new DatabaseSync(source, { readOnly: true })
      try {
        await backup(live, target)
      } finally {
        live.close()
      }
      chmodSync(target, 0o600)
      const copy = new DatabaseSync(target, { readOnly: true })
      try {
        copy.prepare(query).all()
        const rows = copy.prepare('PRAGMA integrity_check').all()
        if (rows.length !== 1 || rows[0]?.integrity_check !== 'ok')
          throw Error('Snapshot failed integrity check')
      } finally {
        copy.close()
      }
    }
  } catch (error) {
    rmSync(folder, { recursive: true, force: true })
    throw error
  }
}
