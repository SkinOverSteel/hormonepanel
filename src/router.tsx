import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Understand } from './pages/Understand'
import { ArticlePage } from './pages/ArticlePage'
import { Compare } from './pages/Compare'
import { Metabolic } from './pages/Metabolic'
import { Tools } from './pages/Tools'
import { BioavailableT } from './pages/tools/BioavailableT'
import { PanelCompleteness } from './pages/tools/PanelCompleteness'
import { TimingChecklist } from './pages/tools/TimingChecklist'
import { ResultsWorksheet } from './pages/tools/ResultsWorksheet'
import { MetabolicContext } from './pages/tools/MetabolicContext'
import { Find } from './pages/Find'
import { Methodology } from './pages/Methodology'
import { NotFound } from './pages/NotFound'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'understand', element: <Understand /> },
      { path: 'understand/:slug', element: <ArticlePage /> },
      { path: 'compare', element: <Compare /> },
      { path: 'metabolic', element: <Metabolic /> },
      { path: 'tools', element: <Tools /> },
      { path: 'tools/bioavailable-testosterone', element: <BioavailableT /> },
      { path: 'tools/panel-completeness', element: <PanelCompleteness /> },
      { path: 'tools/timing-prep', element: <TimingChecklist /> },
      { path: 'tools/results-worksheet', element: <ResultsWorksheet /> },
      { path: 'tools/metabolic-context', element: <MetabolicContext /> },
      { path: 'find', element: <Find /> },
      { path: 'methodology', element: <Methodology /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
