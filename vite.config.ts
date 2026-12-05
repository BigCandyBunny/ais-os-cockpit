import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { statusEndpoint } from './src/lib/statusEndpoint'

// MacMini (.15) hosts the status endpoint at :8765. We proxy /api → it so
// the cockpit always fetches same-origin (no CORS). The target comes from
// STATUS_ENDPOINT, else LAN_PREFIX, else ~/.config/lan-prefix (see
// src/lib/statusEndpoint.ts). Only the dev and preview servers need it, so
// `vite build` and `vitest` run without a prefix.
function readPrefixFile(): string | undefined {
  try {
    return readFileSync(join(homedir(), '.config', 'lan-prefix'), 'utf8')
  } catch {
    return undefined
  }
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => ({
  plugins: [svelte(), svelteTesting()],
  server: {
    host: true,
    strictPort: true,
    port: 5174,
    proxy: command === 'serve' && mode !== 'test' ? {
      // Strip /api/ prefix to match tailscale serve behavior in prod.
      // Backend listens at /status and /health.
      '/api': {
        target: statusEndpoint(process.env, readPrefixFile),
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    } : undefined,
  },
  preview: { host: true, port: 5174 },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
}))
