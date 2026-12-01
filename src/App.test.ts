import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import App from './App.svelte'
import type { StatusPayload } from './lib/types'

const fullPayload: StatusPayload = {
  brief: { date: '2026-05-28', url: 'https://example.com/briefing.md' },
}

const okJson = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })

describe('App', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows a loading state while the fetch is in flight', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    const { container } = render(App)
    expect(container.textContent).toMatch(/loading/i)
  })

  it('renders no process-area cards or deviations panel', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson(fullPayload)))
    const { container } = render(App)
    await waitFor(() => {
      expect(container.textContent).toMatch(/2026-05-28/)
    })
    expect(container.querySelector('[aria-label="Projects"]')).toBeNull()
    expect(container.querySelector('[aria-label="Back on track"]')).toBeNull()
  })

  it('renders the brief banner when payload.brief is present', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson(fullPayload)))
    const { container } = render(App)
    await waitFor(() => {
      expect(container.textContent).toMatch(/2026-05-28/)
    })
    const link = container.querySelector('a[href="https://example.com/briefing.md"]')
    expect(link).toBeTruthy()
  })

  it('skips the brief banner when payload omits brief', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson({})))
    const { container } = render(App)
    await waitFor(() => {
      expect(container.textContent).not.toMatch(/loading status/i)
    })
    // No "Latest briefing" label anywhere
    expect(container.textContent).not.toMatch(/latest briefing/i)
  })

  it('shows an error state when the fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('boom', { status: 500 })))
    const { container } = render(App)
    await waitFor(() => {
      expect(container.textContent).toMatch(/error|failed/i)
    })
  })
})
