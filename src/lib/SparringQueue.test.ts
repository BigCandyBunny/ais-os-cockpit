import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/svelte'
import SparringQueue from './SparringQueue.svelte'

const okJson = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

describe('SparringQueue', () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => vi.unstubAllGlobals())

  it('renders nothing when the queue is empty (day-1 state)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ questions: [] })))
    const { container } = render(SparringQueue, { props: { onAsk: () => {} } })
    // Give the onMount fetch a tick to settle.
    await waitFor(() => {
      // No <section> with the sparring label should be rendered.
      expect(container.querySelector('.sparring')).toBeNull()
    })
  })

  it('renders each question with an Ask-deeper button', async () => {
    const qs = [
      "For today's 'Workshop' meeting with energyvalley.com: relevant KH context?",
      'Anything published in last 24h on Agentic AI in process/energy/mfg?',
    ]
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ questions: qs, updated_at: 1780000000 })))
    const { container } = render(SparringQueue, { props: { onAsk: () => {} } })

    await waitFor(() => {
      const items = container.querySelectorAll('li')
      expect(items.length).toBe(2)
    })
    expect(container.textContent).toMatch(/energyvalley\.com/)
    expect(container.textContent).toMatch(/published in last 24h/)
    const buttons = container.querySelectorAll('button')
    expect(buttons.length).toBe(2)
    buttons.forEach((b) => {
      expect(b.textContent?.toLowerCase()).toMatch(/ask deeper/)
    })
  })

  it('invokes onAsk(question) when the button is clicked', async () => {
    const onAsk = vi.fn()
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ questions: ['Q1?', 'Q2?'] })))
    const { container } = render(SparringQueue, { props: { onAsk } })

    await waitFor(() => {
      expect(container.querySelectorAll('li').length).toBe(2)
    })
    const buttons = container.querySelectorAll('button')
    await fireEvent.click(buttons[1])
    expect(onAsk).toHaveBeenCalledWith('Q2?')
  })

  it('shows an error message when the fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ error: 'boom' }, 500)))
    const { container } = render(SparringQueue, { props: { onAsk: () => {} } })
    await waitFor(() => {
      expect(container.textContent).toMatch(/Sparring queue unreachable/)
    })
  })
})
