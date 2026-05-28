import { defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'

// MacMini (.15) hosts the status endpoint at :8765. We proxy /api → it so
// the cockpit always fetches same-origin (no CORS). Override the target
// with STATUS_ENDPOINT for other hosts.
const STATUS_ENDPOINT = process.env.STATUS_ENDPOINT ?? 'http://192.168.1.15:8765'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), svelteTesting()],
  server: {
    host: true,
    strictPort: true,
    port: 5174,
    proxy: {
      // Strip /api/ prefix to match tailscale serve behavior in prod.
      // Backend listens at /status and /health.
      '/api': {
        target: STATUS_ENDPOINT,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  preview: { host: true, port: 5174 },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
})
