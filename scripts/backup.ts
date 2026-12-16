import { snapshot } from './snapshot'

process.umask(0o077)
await snapshot(process.env, process.argv[2])
console.log('Both database snapshots passed integrity and schema checks.')
