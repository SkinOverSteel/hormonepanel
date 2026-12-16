export type Candidate = {
  id: string
  markers: string[]
  home: boolean
  priced: boolean
  excluded: string[]
}
export type Answers = [string, string, string, string, string]

// Hard constraints first. Prefer fewer extra markers, then a complete total.
// Catalog order breaks exact ties. Seller compensation never enters scoring.
export function recommend(items: Candidate[], [core, extra, method, cost, state]: Answers) {
  const required = [core, extra].filter((id) => id !== 'any')
  return items
    .filter(
      (p) =>
        required.every((id) => p.markers.includes(id)) &&
        (method === 'any' || p.home === (method === 'home')) &&
        (cost === 'any' || p.priced) &&
        !p.excluded.includes(state),
    )
    .sort((a, b) => a.markers.length - b.markers.length || Number(b.priced) - Number(a.priced))[0]?.id
}
