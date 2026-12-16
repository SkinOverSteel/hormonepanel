import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { ArrowRight, ChevronDown, Menu } from 'lucide-react'
import { origin, sitePath } from '../lib/paths'
import './styles.css'

const sans = localFont({
  src: '../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
  variable: '--sans',
  weight: '100 900',
})
const serif = localFont({
  src: [
    {
      path: '../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2',
      weight: '200 800',
    },
    {
      path: '../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2',
      weight: '200 800',
      style: 'italic',
    },
  ],
  variable: '--serif',
  adjustFontFallback: 'Times New Roman',
})
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  icons: { icon: '/favicon.svg' },
  referrer: 'no-referrer',
}

function Brand() {
  return (
    <a href="/" className="brand" aria-label="hormonepanel home">
      <svg viewBox="0 0 36 36" width="35" height="35" aria-hidden>
        <g stroke="currentColor" strokeWidth="4.5" strokeLinecap="round">
          <path d="M4 16v8M11 9v20M18 4v26M25 9v15" />
          <path d="M32 13v5" stroke="#cf6b36" />
        </g>
      </svg>
      <span>
        hormone<b>panel</b>
      </span>
    </a>
  )
}
const navigation: { label: string; href?: string; links?: [string, string][] }[] = [
  {
    label: 'Lab tests',
    links: [
      ['Testosterone', '/understand#marker-total-t'],
      ['Estradiol', '/understand#marker-estradiol'],
      ['Thyroid (TSH)', '/understand#marker-tsh'],
      ['All markers', '/understand#marker-reference'],
    ],
  },
  { label: 'Panels', href: '/#panels' },
  { label: 'Compare costs', href: sitePath('/compare') },
  {
    label: 'Guides',
    links: [
      ['Testing guides', '/#guides'],
      ['Reading results', '/understand/labs-in-hand-no-context'],
      ['Timing and prep', '/tools/timing-prep'],
      ['All guides', '/understand'],
    ],
  },
  { label: 'Methodology', href: sitePath('/methodology') },
]

function Navigation() {
  return (
    <nav aria-label="Main">
      {navigation.map((item) =>
        item.links ? (
          <details key={item.label} name="main">
            <summary>
              {item.label}
              <ChevronDown size={15} aria-hidden />
            </summary>
            <div>
              {item.links.map(([label, href]) => (
                <a key={label} href={href.startsWith('/#') ? href : sitePath(href)}>
                  {label}
                </a>
              ))}
            </div>
          </details>
        ) : (
          <a key={item.label} href={item.href}>
            {item.label}
          </a>
        ),
      )}
    </nav>
  )
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable + ' ' + serif.variable}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <header>
          <div className="wrap masthead">
            <Brand />
            <div className="wide-nav">
              <Navigation />
            </div>
            <a className="button finder" href={sitePath('/find')}>
              Find a panel <ArrowRight size={17} aria-hidden />
            </a>
            <details className="compact-nav">
              <summary aria-label="Navigation menu">
                <Menu size={24} aria-hidden />
              </summary>
              <Navigation />
            </details>
          </div>
        </header>
        <main id="main" className="wrap">
          {children}
        </main>
        <footer>
          <div className="wrap">
            <Brand />
            <p>
              Educational information, not medical advice. Hormone results do not diagnose a condition.
              Discuss them with a licensed clinician.
            </p>
            <a href={sitePath('/methodology')}>Methodology and disclosures</a>
          </div>
        </footer>
      </body>
    </html>
  )
}
