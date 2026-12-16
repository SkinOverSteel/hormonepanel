import { DatabaseSync } from 'node:sqlite'
import type { storage } from './runtime'
import type { Metric } from '../lib/events'

export function openStore({ email: dbPath, counters, retention }: ReturnType<typeof storage>) {
  const db = new DatabaseSync(dbPath)
  db.exec(
    'CREATE TABLE IF NOT EXISTS access(email TEXT PRIMARY KEY COLLATE NOCASE, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  )
  const add = db.prepare('INSERT OR IGNORE INTO access(email) VALUES (?)')
  const metrics = new DatabaseSync(counters)
  metrics.exec(
    'CREATE TABLE IF NOT EXISTS counts(day TEXT, event TEXT, total INTEGER, PRIMARY KEY(day,event))',
  )
  db.exec('PRAGMA secure_delete=ON')
  const purge = () => {
    if (!retention) return
    const offset = '-' + (retention - 1) + ' days'
    db.prepare("DELETE FROM access WHERE created < date('now', ?)").run(offset)
    metrics.prepare("DELETE FROM counts WHERE day < date('now', ?)").run(offset)
  }

  const increment = metrics.prepare(
    "INSERT INTO counts VALUES(date('now'),?,1) ON CONFLICT(day,event) DO UPDATE SET total=total+1",
  )

  purge()
  const timer = retention ? setInterval(purge, 3600000).unref() : null
  return {
    add(email: string) {
      add.run(email)
    },
    record(event: Metric, start: boolean) {
      metrics.exec('BEGIN IMMEDIATE')
      try {
        increment.run(event)
        if (start) increment.run('sessions')
        metrics.exec('COMMIT')
      } catch (error) {
        if (metrics.isTransaction) metrics.exec('ROLLBACK')
        throw error
      }
    },
    close() {
      if (timer) clearInterval(timer)
      db.close()
      metrics.close()
    },
  }
}
