import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { legacyRoutes, shared } from './routes'
import { inspect } from './export-audit'
import { origin } from '../lib/paths'

const serve = createRequire(import.meta.url)('serve-handler')
let rollback = false
// Short-lived loopback probe. Never expose draft HTML through a public listener.
const server = createServer((req, res) => {
  const path = req.url ?? ''
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('Cache-Control', 'no-store')
  if (!legacyRoutes.includes(path) && !(path === '/cost' && !rollback)) {
    res.writeHead(404).end()
    return
  }
  const legacy = rollback || path === '/tools' || path.startsWith('/tools/') ||
    ['/find', '/understand', '/metabolic', '/genetic-testing'].includes(path)
  return serve(req, res, { public: legacy ? 'dist' : 'out', directoryListing: false })
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
try {
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Missing loopback address')
  const probe = (path: string) => fetch('http://127.0.0.1:' + address.port + path, { redirect: 'error' })
  for (const mode of ['staging', 'rollback']) {
    rollback = mode === 'rollback'
    for (const route of legacyRoutes) {
      const response = await probe(route)
      assert.equal(response.status, 200, route)
      assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow')
      const dir = !rollback && shared.includes(route) ? 'out' : 'dist'
      const file = dir + (route === '/' ? '/index' : route) + '.html'
      const html = await response.text()
      assert.ok(html === readFileSync(file, 'utf8'), 'Wrong response for ' + route)
      const canonical = inspect(html).canonicals
      assert.equal(canonical.length, 1)
      assert.equal(new URL(canonical[0]!).href, origin + route)
    }
    assert.equal((await probe('/cost')).status, rollback ? 404 : 200)
    assert.equal((await probe('/missing')).status, 404)
    console.log(mode, legacyRoutes.length, 'legacy URLs verified')
  }
} finally {
  server.close()
}
