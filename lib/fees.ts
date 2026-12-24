import { catalogListings } from '../data/listings'

export const WORKSHEET_HREF = '/tools/results-worksheet'
export const WORKSHEET_LABEL = 'Build a results worksheet'

const isoDate = /^\d{4}-\d{2}-\d{2}$/

export type FeeRecord = {
  id: string
  requiredFeeUsd: number | null
  feeNote: string
  feeVerified: string | null
}

export function assertFeeRecord(row: FeeRecord, now = Date.now()) {
  if (!row.feeNote.trim()) throw Error('Missing fee verification note for ' + row.id)
  if (row.requiredFeeUsd === null) {
    if (row.feeVerified !== null) throw Error('Unknown fees cannot carry a verification date for ' + row.id)
    return
  }
  if (!Number.isFinite(row.requiredFeeUsd) || row.requiredFeeUsd < 0)
    throw Error('Invalid mandatory fee for ' + row.id)
  if (!row.feeVerified || !isoDate.test(row.feeVerified))
    throw Error('Confirmed fees need a verification date for ' + row.id)
  const verified = Date.parse(row.feeVerified + 'T00:00:00Z')
  if (Number.isNaN(verified) || new Date(verified).toISOString().slice(0, 10) !== row.feeVerified)
    throw Error('Invalid fee verification date for ' + row.id)
  if (verified > now) throw Error('Fee verification date is in the future for ' + row.id)
  if (row.requiredFeeUsd === 0 && !/includ/i.test(row.feeNote))
    throw Error('A zero fee requires verified inclusion for ' + row.id)
}

export function assertCatalogFees(rows: FeeRecord[] = catalogListings) {
  for (const row of rows) assertFeeRecord(row)
}

export function incompleteTotal(charges: { price: number | null; mandatoryFees: number | null }) {
  return charges.price === null || charges.mandatoryFees === null
}
