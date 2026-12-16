import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const baseURL = 'http://127.0.0.1:4174'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  webServer: { command: 'pnpm exec serve out -l tcp://127.0.0.1:4174 --no-clipboard', url: baseURL },
  use: {
    baseURL,
    launchOptions: { executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined },
  },
})
