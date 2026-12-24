/** Reads a lab value. Blank, zero, negative and non-numeric entries give no result. */
export function parsePositive(value: string): number | null {
  if (value.trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}
