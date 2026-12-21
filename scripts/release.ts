import { execFileSync, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { once } from 'node:events'
import { cleanRevision, manifestFile, seal, snapshot } from './artifacts'

if (process.argv.length !== 2) throw Error('Release does not accept extra arguments')
const revision = cleanRevision()
for (const path of ['out', 'dist', '.next', manifestFile]) {
  if (existsSync(path)) throw Error('Use a fresh release checkout. Found ' + path)
}
// Browser checks must never connect to persistent stores.
delete process.env.HP_EMAIL_DB
delete process.env.HP_METRICS_DB
const run = (...args: string[]) => execFileSync('pnpm', args, { stdio: 'inherit' })
run('lint')
run('typecheck')
run('test')
run('legacy:build')
process.env.HP_BUILD_REVISION = revision
run('build')
const candidate = snapshot()
run('readiness')
run('test:browser')
run('rehearse')
run('lint:publish')
run('readiness', '--publish')

// Audit only the candidate served by this process, irrespective of caller environment.
const { server } = await import('./preview')
try {
  if (!server.listening) await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Missing release preview')
  const audit = spawn('pnpm', ['lighthouse'], {
    stdio: 'inherit',
    env: { ...process.env, HP_AUDIT_ORIGIN: 'http://127.0.0.1:' + address.port },
  })
  const [status] = await once(audit, 'exit')
  if (status !== 0) throw Error('Release Lighthouse checks failed')
} finally {
  server.close()
}
if (cleanRevision() !== revision) throw Error('Revision changed since build began')
console.log('Validated revision', revision)
console.log('HP_RELEASE_SHA256=' + seal(candidate))
