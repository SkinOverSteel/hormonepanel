import type { RouteObject } from 'react-router-dom'
import { Layout } from './components/Layout'

// Each page loads as its own file the first time it is visited, so a visitor
// downloads only the code for the pages they open.
const page = <K extends string>(load: () => Promise<Record<K, React.ComponentType>>, name: K) =>
  async () => ({ Component: (await load())[name] })

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, lazy: page(() => import('./pages/Home'), 'Home') },
      { path: 'understand', lazy: page(() => import('./pages/Understand'), 'Understand') },
      { path: 'understand/:slug', lazy: page(() => import('./pages/ArticlePage'), 'ArticlePage') },
      { path: 'compare', lazy: page(() => import('./pages/Compare'), 'Compare') },
      { path: 'metabolic', lazy: page(() => import('./pages/Metabolic'), 'Metabolic') },
      { path: 'tools', lazy: page(() => import('./pages/Tools'), 'Tools') },
      { path: 'tools/bioavailable-testosterone', lazy: page(() => import('./pages/tools/BioavailableT'), 'BioavailableT') },
      { path: 'tools/panel-completeness', lazy: page(() => import('./pages/tools/PanelCompleteness'), 'PanelCompleteness') },
      { path: 'tools/timing-prep', lazy: page(() => import('./pages/tools/TimingChecklist'), 'TimingChecklist') },
      { path: 'tools/results-worksheet', lazy: page(() => import('./pages/tools/ResultsWorksheet'), 'ResultsWorksheet') },
      { path: 'tools/metabolic-context', lazy: page(() => import('./pages/tools/MetabolicContext'), 'MetabolicContext') },
      { path: 'find', lazy: page(() => import('./pages/Find'), 'Find') },
      { path: 'methodology', lazy: page(() => import('./pages/Methodology'), 'Methodology') },
      { path: '*', lazy: page(() => import('./pages/NotFound'), 'NotFound') },
    ],
  },
]
