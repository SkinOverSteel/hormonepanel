import { verifyProduction } from './artifacts'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { openStore } from './store'
import { requestPolicy, securityPolicy, storage } from './runtime'
import { events } from '../lib/events'
import { z } from 'zod'
const compress = createRequire(import.meta.url)('compression')()
const serve = createRequire(import.meta.url)('serve-handler')
const production = process.argv.includes('--production')
if (production) verifyProduction()
const port = Number(production ? (process.env.PORT ?? 3000) : (process.argv[2] ?? 3000))
const csp = securityPolicy(production)
const authorize = requestPolicy(production, port)
const paths = storage(process.env, production)
process.umask(0o077)
const store = openStore(paths)
const metric = z.strictObject({ event: z.enum(events), start: z.boolean() })
const payload = z.strictObject({ email: z.email().max(254) })
export const server = createServer(async (req, res) => {
  res.setHeader('Content-Security-Policy', csp)
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (req.url !== '/api/quiz-email' && req.url !== '/api/events')
    return compress(req, res, () => serve(req, res, { public: 'out', directoryListing: false }))
  res.setHeader('Cache-Control', 'no-store')
  const end = (code: number) => res.writeHead(code).end()
  if (req.method !== 'POST') return end(405)
  const denied = authorize(req.headers.origin, req.headers['x-real-ip'], req.url === '/api/quiz-email')
  if (denied) return end(denied)
  if (req.headers['content-type'] !== 'application/json') return end(415)
  let body = ''
  req.setEncoding('utf8')
  try {
    for await (const chunk of req) {
      body += chunk
      if (body.length > 1024) return end(413)
    }
  } catch {
    return end(400)
  }
  let input: unknown
  try {
    input = JSON.parse(body)
  } catch {
    return end(400)
  }
  if (req.url === '/api/events') {
    const parsed = metric.safeParse(input)
    if (!parsed.success || (parsed.data.start && parsed.data.event !== 'page_view')) return end(400)
    try {
      store.record(parsed.data.event, parsed.data.start)
    } catch {
      return end(503)
    }
    return end(204)
  }
  const parsed = payload.safeParse(input)
  if (!parsed.success) return end(400)
  try {
    store.add(parsed.data.email)
  } catch {
    return end(503)
  }
  return end(204)
}).listen(port, '127.0.0.1', () =>
  console.log(
    'Listening at http://127.0.0.1:' + port,
    paths.email !== ':memory:' ? '(persistent)' : '(temporary emails)',
  ),
)
