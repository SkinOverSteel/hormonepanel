import { DatabaseSync } from 'node:sqlite'
const path = process.env.HP_METRICS_DB
if (!path) throw Error('Set HP_METRICS_DB to the counter database path')
const db = new DatabaseSync(path, { readOnly: true })
const counts = Object.fromEntries(
  db
    .prepare('SELECT event,sum(total) AS count FROM counts GROUP BY event')
    .all()
    .map((row) => [row.event, row.count]),
)
// Count addresses without joining them to event data or reading identifiers.
const emailPath = process.env.HP_EMAIL_DB
if (emailPath) {
  const access = new DatabaseSync(emailPath, { readOnly: true })
  counts.captures = access.prepare('SELECT count(*) AS total FROM access').get()!.total
  access.close()
}
const rate = (key: string) =>
  counts.sessions ? Math.round((100000 * (counts[key] ?? 0)) / counts.sessions) / 100 : null
console.log(
  JSON.stringify(
    {
      counts,
      per1000Sessions: {
        outboundClicks: rate('outbound_click'),
        acceptedSubmissions: rate('email_submit'),
        distinctEmailCaptures: emailPath ? rate('captures') : null,
      },
    },
    null,
    2,
  ),
)
db.close()
