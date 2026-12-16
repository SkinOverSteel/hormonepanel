import { mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { it, expect } from 'vitest'
import { storage, requestPolicy } from '../scripts/runtime'
import { openStore } from '../scripts/store'
import { origin } from '../lib/paths'

it('requires the canonical origin and an IP supplied by the local proxy, with separate limits', () => {
  const policy = requestPolicy(true, 3000)
  const ip = '192.0.2.1'
  expect(policy('http://localhost:3000', ip, true)).toBe(403)
  expect(policy(origin, undefined, false)).toBe(403)
  expect(policy(origin, ip + ', 127.0.0.1', false)).toBe(403)
  for (let i = 0; i < 10; i++) expect(policy(origin, ip, true)).toBe(0)
  expect(policy(origin, ip, true)).toBe(429)
  expect(policy(origin, ip, false)).toBe(0)
  expect(policy(origin, '192.0.2.2', true)).toBe(0)
})

it('requires private separate paths and an explicit retention period in production', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hp-test-'))
  try {
    const email = join(dir, 'a')
    const counters = join(dir, 'b')
    expect(() => storage({}, true)).toThrow()
    expect(() => storage({ HP_EMAIL_DB: email, HP_METRICS_DB: counters }, true)).toThrow()
    expect(() => storage({ HP_EMAIL_DB: email, HP_METRICS_DB: email }, false)).toThrow()
    symlinkSync(process.cwd(), join(dir, 'alias'))
    expect(() => storage({ HP_EMAIL_DB: join(dir, 'alias', 'email') }, false)).toThrow()
    const config = storage({ HP_EMAIL_DB: email, HP_METRICS_DB: counters, HP_RETENTION_DAYS: '7' }, true)
    const first = openStore(config)
    first.add('example@example.org')
    first.add('EXAMPLE@example.org')
    first.record('page_view', true)
    first.record('outbound_click', false)
    first.close()
    const access = new DatabaseSync(email)
    const metrics = new DatabaseSync(counters)
    access.exec("INSERT INTO access VALUES ('old@example.org','2000-01-01')")
    metrics.exec("INSERT INTO counts VALUES ('2000-01-01','page_view',100)")
    openStore(config).close()
    expect(access.prepare('SELECT email FROM access').all()).toEqual([{ email: 'example@example.org' }])
    expect(metrics.prepare('SELECT event,total FROM counts ORDER BY event').all()).toEqual(
      ['outbound_click', 'page_view', 'sessions'].map((event) => ({ event, total: 1 })),
    )
    access.close()
    metrics.close()
  } finally {
    rmSync(dir, { recursive: true })
  }
})
