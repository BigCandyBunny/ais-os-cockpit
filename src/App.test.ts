import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import App from './App.svelte'
import type { StatusPayload } from './lib/types'

const fullPayload: StatusPayload = {
  areas: {
    Projects: { counts: { open: 2, done: 5 }, overdue: [], stalled: [] },
    DemoCases: { counts: { open: 1, done: 0 }, overdue: [], stalled: [] },
    Marketing: {
      counts: { open: 4, done: 1 },
      overdue: [{ id: 'm1', name: 'late marketing item' }],
      stalled: [],
    },
    Accounting: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
  },
  totals: { open: 7, done: 6, overdue: 1, stalled: 0 },
  generated_at: '2026-05-28T08:00:00+00:00',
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

  it('renders the four process-area cards once status loads', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson(fullPayload)))
    const { container } = render(App)
    await waitFor(() => {
      expect(container.querySelector('[aria-label="Projects"]')).toBeTruthy()
    })
    expect(container.querySelector('[aria-label="DemoCases"]')).toBeTruthy()
    expect(container.querySelector('[aria-label="Marketing"]')).toBeTruthy()
    expect(container.querySelector('[aria-label="Accounting"]')).toBeTruthy()
  })

  it('renders the deviations panel once status loads', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson(fullPayload)))
    const { container } = render(App)
    await waitFor(() => {
      expect(container.querySelector('[aria-label="Back on track"]')).toBeTruthy()
    })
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
    const noBrief = { ...fullPayload, brief: undefined }
    vi.stubGlobal('fetch', vi.fn(async () => okJson(noBrief)))
    const { container } = render(App)
    await waitFor(() => {
      expect(container.querySelector('[aria-label="Projects"]')).toBeTruthy()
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
