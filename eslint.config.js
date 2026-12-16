import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

// Flat config (ESLint 9+). Covers the Vite + React + TS app and the Node build
// scripts. Kept intentionally close to the official Vite react-ts template so
// `npm run lint` is predictable and low-friction.
export default tseslint.config(
  { ignores: ['dist', '.next', 'out', 'test-results', 'playwright-report', 'next-env.d.ts', 'node_modules', 'public/sitemap.xml'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true, allowExportNames: ['metadata', 'generateStaticParams', 'generateMetadata'] }],
    },
  },
  {
    // Build/config scripts run in Node, not the browser.
    files: ['scripts/**/*.{js,mjs,cjs}', '*.config.{js,cjs,mjs}'],
    languageOptions: {
      globals: globals.node,
    },
  },
)
