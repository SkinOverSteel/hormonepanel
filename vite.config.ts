/// <reference types="vitest/config" />
import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const editorialImages = new URL('./public/images/', import.meta.url)

// Only advertise variants shipped with the current client and prerender builds.
export default defineConfig({
  define: {
    __EDITORIAL_IMAGES__: JSON.stringify(existsSync(editorialImages)
      ? readdirSync(editorialImages, { withFileTypes: true }).filter((entry) => entry.isFile()).map(({ name }) => name)
      : []),
  },
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
})
