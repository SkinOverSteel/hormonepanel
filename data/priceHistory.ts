// Append observations after seller review. Price and fee dates are independent.
// November list prices: src/data/panels.ts @ ec9c910ee9e9c2e49d8ec163a04a4d14685f468b
// December baseline: data/listings.ts @ 43e4f3ebb4ae7b2514948d64e459a905bfb61026
export type Observation = {
  id: string
  date: string
  price: number | null
  fee: number | null
  feeDate: string | null
}

export const observations: Observation[] = [
  { id: 'quest-total-t', date: '2026-11-23', price: 69, fee: null, feeDate: null },
  { id: 'labcorp-total-t', date: '2026-11-23', price: 69, fee: null, feeDate: null },
  { id: 'labcorp-comprehensive-t', date: '2026-11-23', price: 159, fee: null, feeDate: null },
  { id: 'marek-comprehensive', date: '2026-11-23', price: 495, fee: null, feeDate: null },
  { id: 'marek-base', date: '2026-11-23', price: 250, fee: null, feeDate: null },
  { id: 'quest-menopause', date: '2026-11-23', price: 155, fee: null, feeDate: null },
  { id: 'labcorp-menopause', date: '2026-11-23', price: 139, fee: null, feeDate: null },
  { id: 'everlywell-womens-fertility', date: '2026-11-23', price: 149, fee: null, feeDate: null },
  { id: 'quest-total-t', date: '2026-12-16', price: 69, fee: 6, feeDate: '2026-12-24' },
  { id: 'labcorp-total-t', date: '2026-12-16', price: 69, fee: 0, feeDate: '2026-12-24' },
  { id: 'labcorp-comprehensive-t', date: '2026-12-16', price: 159, fee: 0, feeDate: '2026-12-24' },
  { id: 'everlywell-mens-health', date: '2026-12-16', price: 249, fee: null, feeDate: null },
  { id: 'everlywell-testosterone', date: '2026-12-25', price: 69, fee: null, feeDate: null },
  { id: 'marek-comprehensive', date: '2026-12-24', price: 495, fee: 0, feeDate: '2026-12-24' },
  { id: 'marek-base', date: '2026-12-24', price: 250, fee: 0, feeDate: '2026-12-24' },
  { id: 'quest-menopause', date: '2026-12-24', price: 155, fee: 6, feeDate: '2026-12-24' },
  { id: 'labcorp-menopause', date: '2026-12-16', price: 139, fee: 0, feeDate: '2026-12-24' },
  { id: 'everlywell-womens-health', date: '2026-12-24', price: 249, fee: null, feeDate: null },
  { id: 'everlywell-womens-fertility', date: '2026-12-16', price: 149, fee: null, feeDate: null },
  { id: 'labcorp-amh', date: '2026-12-16', price: 139, fee: 0, feeDate: '2026-12-24' },
  { id: 'labcorp-fasting-glucose', date: '2026-12-16', price: 39, fee: 0, feeDate: '2026-12-24' },
  { id: 'labcorp-lipids', date: '2026-12-24', price: 59, fee: 0, feeDate: '2026-12-24' },
  { id: 'labcorp-pcos', date: '2026-12-24', price: 589, fee: 0, feeDate: '2026-12-24' },
  { id: 'ulta-homa-inputs', date: '2026-12-16', price: 32.9, fee: 12.95, feeDate: '2026-12-24' },
  { id: 'quest-total-t', date: '2026-12-31', price: 69, fee: 6, feeDate: '2026-12-31' },
  { id: 'labcorp-total-t', date: '2026-12-31', price: 69, fee: 0, feeDate: '2026-12-31' },
  { id: 'labcorp-comprehensive-t', date: '2026-12-31', price: 159, fee: 0, feeDate: '2026-12-31' },
  { id: 'everlywell-mens-health', date: '2026-12-31', price: 249, fee: null, feeDate: null },
  { id: 'everlywell-testosterone', date: '2026-12-31', price: 69, fee: null, feeDate: null },
  { id: 'marek-comprehensive', date: '2026-12-31', price: 495, fee: 0, feeDate: '2026-12-31' },
  { id: 'marek-base', date: '2026-12-31', price: 250, fee: 0, feeDate: '2026-12-31' },
  { id: 'quest-menopause', date: '2026-12-31', price: 155, fee: 6, feeDate: '2026-12-31' },
  { id: 'labcorp-menopause', date: '2026-12-31', price: 139, fee: 0, feeDate: '2026-12-31' },
  { id: 'everlywell-womens-health', date: '2026-12-31', price: 249, fee: null, feeDate: null },
  { id: 'everlywell-womens-fertility', date: '2026-12-31', price: 149, fee: null, feeDate: null },
  { id: 'labcorp-amh', date: '2026-12-31', price: 139, fee: 0, feeDate: '2026-12-31' },
  { id: 'labcorp-fasting-glucose', date: '2026-12-31', price: 39, fee: 0, feeDate: '2026-12-31' },
  { id: 'labcorp-lipids', date: '2026-12-31', price: 59, fee: 0, feeDate: '2026-12-31' },
  { id: 'labcorp-pcos', date: '2026-12-31', price: 589, fee: 0, feeDate: '2026-12-31' },
  { id: 'ulta-homa-inputs', date: '2026-12-31', price: 32.9, fee: 12.95, feeDate: '2026-12-31' },
]

export function historyFor(id: string) {
  return observations.filter(row => row.id === id)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.feeDate ?? '').localeCompare(b.feeDate ?? ''))
}
