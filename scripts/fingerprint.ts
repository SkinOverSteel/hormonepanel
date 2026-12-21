import { globSync } from 'node:fs'
import { fingerprint } from '../lib/content'

const files = globSync('content/**/*.mdx').sort()
const requested = process.argv.slice(2)
for (const file of requested.length ? requested : files) {
  if (!files.includes(file)) throw Error('Unknown page ' + file)
  console.log('Clinical-Fingerprint: ' + file + ' ' + fingerprint(file))
}
