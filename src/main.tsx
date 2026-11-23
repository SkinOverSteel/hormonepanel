import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { routes } from './router'
import { limitAnalyticsUrl } from './lib/analyticsPrivacy'
import './index.css'

const router = createBrowserRouter(routes)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Analytics beforeSend={limitAnalyticsUrl} />
  </StrictMode>,
)
