import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), svelteTesting()],
  server: { host: true, strictPort: true, port: 5174 },
  preview: { host: true, port: 5174 },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
})
