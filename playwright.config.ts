import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const baseURL = 'http://127.0.0.1:4174'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  webServer: { command: 'pnpm exec tsx scripts/preview.ts 4174', url: baseURL },
  use: {
    baseURL,
    launchOptions: { executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined },
  },
})
