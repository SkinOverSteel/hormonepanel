import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { ArrowRight, ChevronDown, Menu } from 'lucide-react'
import { origin, sitePath } from '../lib/paths'
import './styles.css'

const sans = localFont({
  preload: false,
  display: 'optional',
  src: '../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
  variable: '--sans',
  weight: '100 900',
})
const serif = localFont({
  preload: false,
  display: 'optional',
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
      ['Testosterone', '/tests/total-t'],
      ['Estradiol', '/tests/estradiol'],
      ['Thyroid (TSH)', '/tests/tsh'],
      ['All markers', '/tests'],
      ['Panel quiz', '/quiz'],
    ],
  },
  { label: 'Panels', href: '/panels' },
  { label: 'Compare', href: '/compare' },
  { label: 'Costs', href: '/cost' },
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
            <a className="button finder" href="/quiz">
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
            <nav aria-label="Editorial">
              <a href="/about">About</a>
              <a href="/reviewers">Reviewers</a>
              <a href="/methodology">Methodology</a>
              <a href="/disclosures">Disclosures</a>
            </nav>
          </div>
        </footer>
        <script defer src="/decision.js" />
      </body>
    </html>
  )
}
