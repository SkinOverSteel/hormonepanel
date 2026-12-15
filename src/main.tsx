import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, matchRoutes, RouterProvider } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { routes } from './router'
import { limitAnalyticsUrl } from './lib/analyticsPrivacy'
import './index.css'

// Load the current page's code before the first render, so the pre-rendered
// HTML is replaced by the same page without a blank frame in between.
await Promise.all(
  (matchRoutes(routes, window.location) ?? []).map(async ({ route }) => {
    if (typeof route.lazy !== 'function') return
    Object.assign(route, await route.lazy())
    delete route.lazy
  }),
)

const router = createBrowserRouter(routes)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Analytics beforeSend={limitAnalyticsUrl} />
  </StrictMode>,
)
