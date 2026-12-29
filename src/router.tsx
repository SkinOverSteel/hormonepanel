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
      { index: true, lazy: page(() => import('./screens/Home'), 'Home') },
      { path: 'understand', lazy: page(() => import('./screens/Understand'), 'Understand') },
      { path: 'understand/:slug', lazy: page(() => import('./screens/ArticlePage'), 'ArticlePage') },
      { path: 'markers', lazy: page(() => import('./screens/Atlas'), 'Atlas') },
      { path: 'markers/:id', lazy: page(() => import('./screens/Atlas'), 'Profile') },
      { path: 'compare', lazy: page(() => import('./screens/Compare'), 'Compare') },
      { path: 'metabolic', lazy: page(() => import('./screens/Metabolic'), 'Metabolic') },
      { path: 'genetic-testing', lazy: page(() => import('./screens/GeneticTesting'), 'GeneticTesting') },
      { path: 'tools', lazy: page(() => import('./screens/Tools'), 'Tools') },
      { path: 'tools/bioavailable-testosterone', lazy: page(() => import('./screens/tools/BioavailableT'), 'BioavailableT') },
      { path: 'tools/panel-completeness', lazy: page(() => import('./screens/tools/PanelCompleteness'), 'PanelCompleteness') },
      { path: 'tools/timing-prep', lazy: page(() => import('./screens/tools/TimingChecklist'), 'TimingChecklist') },
      { path: 'tools/results-worksheet', lazy: page(() => import('./screens/tools/ResultsWorksheet'), 'ResultsWorksheet') },
      { path: 'tools/metabolic-context', lazy: page(() => import('./screens/tools/MetabolicContext'), 'MetabolicContext') },
      { path: 'find', lazy: page(() => import('./screens/Find'), 'Find') },
      { path: 'methodology', lazy: page(() => import('./screens/Methodology'), 'Methodology') },
      { path: '*', lazy: page(() => import('./screens/NotFound'), 'NotFound') },
    ],
  },
]
