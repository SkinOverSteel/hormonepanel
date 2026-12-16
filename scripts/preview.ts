import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { DatabaseSync } from 'node:sqlite'
import { isAbsolute, relative } from 'node:path'
import { z } from 'zod'
const serve = createRequire(import.meta.url)('serve-handler')
const port = Number(process.argv[2] ?? 3000)
const dbPath = process.env.HP_EMAIL_DB
if (dbPath && (!isAbsolute(dbPath) || !relative(process.cwd(), dbPath).startsWith('../')))
  throw Error('Use an absolute database path outside the checkout')
process.umask(0o077)
const db = new DatabaseSync(dbPath ?? ':memory:')
db.exec(
  'CREATE TABLE IF NOT EXISTS access(email TEXT PRIMARY KEY COLLATE NOCASE, created TEXT DEFAULT CURRENT_TIMESTAMP)',
)
const add = db.prepare('INSERT OR IGNORE INTO access(email) VALUES (?)')
const payload = z.strictObject({ email: z.email().max(254) })
createServer(async (req, res) => {
  if (req.url !== '/api/quiz-email') return serve(req, res, { public: 'out', directoryListing: false })
  res.setHeader('Cache-Control', 'no-store')
  const end = (code: number) => res.writeHead(code).end()
  if (req.method !== 'POST') return end(405)
  if (
    req.headers.origin !== 'http://127.0.0.1:' + port &&
    req.headers.origin !== 'http://localhost:' + port
  )
    return end(403)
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
  const parsed = payload.safeParse(input)
  if (!parsed.success) return end(400)
  try {
    add.run(parsed.data.email)
  } catch {
    return end(503)
  }
  return end(204)
}).listen(port, '127.0.0.1', () =>
  console.log('Review at http://127.0.0.1:' + port, dbPath ? '(persistent)' : '(temporary emails)'),
)
