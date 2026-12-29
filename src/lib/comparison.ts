import type { Panel } from '../data/types'

export const limit = 4

export function selectedPanels(params: URLSearchParams, catalog: Panel[]) {
  const selected: Panel[] = []
  for (const id of new Set(params.getAll('panel'))) {
    const panel = catalog.find(item => item.id === id)
    if (panel) selected.push(panel)
    if (selected.length === limit) break
  }
  return selected
}

// Build from validated catalog entries. Never include location, concern or unrelated parameters.
export function sharePath(panels: Panel[]) {
  const params = new URLSearchParams(panels.map(({ id }) => ['panel', id]))
  return '/compare?' + params + '#side-by-side'
}

export function coverage(panels: Panel[]) {
  const ids = [...new Set(panels.flatMap(p => p.markers))]
  return ids.map(id => ({ id, count: panels.filter(p => p.markers.includes(id)).length }))
    .sort((a, b) => b.count - a.count)
}

export function method(p: Panel, id: string) {
  if (!p.markers.includes(id)) return 'Not listed'
  const assay = p.assay
  if (id === 'free-t') {
    if (assay?.freeT === 'calculated') return 'Calculated'
    if (assay?.freeT === 'equilibrium-dialysis') return 'Measured · equilibrium dialysis'
    if (assay?.freeT === 'direct-analog') return 'Measured · direct analog'
  }
  if (id === 'total-t') {
    if (assay?.totalT === 'lc-ms') return 'LC-MS'
    if (assay?.totalT === 'immunoassay') return 'Immunoassay'
  }
  if (id === 'estradiol') {
    if (assay?.estradiol === 'sensitive-lc-ms') return 'Sensitive LC-MS/MS'
    if (assay?.estradiol === 'standard-immunoassay') return 'Immunoassay'
  }
  return 'Listed'
}
