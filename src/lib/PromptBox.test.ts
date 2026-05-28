import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/svelte'
import PromptBox from './PromptBox.svelte'
import type { QueryResponse } from './types'

const sample: QueryResponse = {
  prompt: 'Q',
  kh: 'KH says **hi**.',
  web: 'Web says today.',
}

const okJson = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

describe('PromptBox', () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => vi.unstubAllGlobals())

  it('renders the textarea and a submit button', () => {
    const { container } = render(PromptBox)
    expect(container.querySelector('textarea')).toBeTruthy()
    const button = container.querySelector('button[type="submit"]') as HTMLButtonElement
    expect(button).toBeTruthy()
    // Disabled until there's something in the box.
    expect(button.disabled).toBe(true)
  })

  it('submits the trimmed prompt and renders KH + web responses', async () => {
    const fetchSpy = vi.fn(async () => okJson(sample))
    vi.stubGlobal('fetch', fetchSpy)
    const { container } = render(PromptBox)

    const textarea = container.querySelector('textarea') as HTMLTextAreaElement
    await fireEvent.input(textarea, { target: { value: '  Test?  ' } })
    const button = container.querySelector('button[type="submit"]') as HTMLButtonElement
    await fireEvent.click(button)

    await waitFor(() => {
      expect(container.textContent).toMatch(/KH says/)
    })
    expect(container.textContent).toMatch(/Web says today/)
    // Was the request the trimmed text?
    const [, init] = fetchSpy.mock.calls[0]
    expect(init.body).toBe(JSON.stringify({ prompt: 'Test?' }))
  })

  it('shows an error message when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ error: 'boom' }, 502)))
    const { container } = render(PromptBox)

    const textarea = container.querySelector('textarea') as HTMLTextAreaElement
    await fireEvent.input(textarea, { target: { value: 'Q' } })
    await fireEvent.click(container.querySelector('button[type="submit"]') as HTMLButtonElement)

    await waitFor(() => {
      expect(container.textContent).toMatch(/Query failed/)
    })
  })
})
