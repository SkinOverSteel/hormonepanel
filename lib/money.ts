export type Charges = { price: number | null; mandatoryFees: number | null }

export function effectiveCost({ price, mandatoryFees }: Charges) {
  if (price === null || mandatoryFees === null) return null
  return (Math.round(price * 100) + Math.round(mandatoryFees * 100)) / 100
}

export function dollars(value: number | null) {
  if (value === null) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)
}
export function displayTotal(charges: Charges) {
  const total = effectiveCost(charges)
  return total === null ? 'unknown' : dollars(total)
}
