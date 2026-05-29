import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/svelte'
import PromptBox from './PromptBox.svelte'
import type { QueryResponse } from './types'

const sample: QueryResponse = {
  prompt: 'Q',
  kh: 'KH says **hi**.',
  web: 'Web says today.',
  verified_urls: [
    { url: 'https://ok.example.com', status: 200, title: 'OK title' },
    { url: 'https://bad.example.com', status: 404, error: 'HTTP 404' },
  ],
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

  it('renders the verified URL list with ok/bad marks', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson(sample)))
    const { container } = render(PromptBox)
    await fireEvent.input(container.querySelector('textarea') as HTMLTextAreaElement, { target: { value: 'Q' } })
    await fireEvent.click(container.querySelector('button[type="submit"]') as HTMLButtonElement)
    await waitFor(() => {
      expect(container.querySelector('.verified')).toBeTruthy()
    })
    const items = container.querySelectorAll('.vurl')
    expect(items.length).toBe(2)
    expect(items[0].getAttribute('data-state')).toBe('ok')
    expect(items[1].getAttribute('data-state')).toBe('bad')
    expect(container.textContent).toMatch(/OK title/)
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

  it('fills the textarea when a presetPrompt + new presetToken arrives', async () => {
    // SparringQueue ("Ask deeper" click) drives this: parent bumps the
    // token + sets the prompt. Mount starts at token 0 → no-op on first paint.
    const { container, rerender } = render(PromptBox, {
      props: { presetPrompt: '', presetToken: 0 },
    })
    expect((container.querySelector('textarea') as HTMLTextAreaElement).value).toBe('')

    await rerender({
      presetPrompt: 'Why agentic AI in process industries?',
      presetToken: 1,
    })

    await waitFor(() => {
      const ta = container.querySelector('textarea') as HTMLTextAreaElement
      expect(ta.value).toBe('Why agentic AI in process industries?')
    })
    const button = container.querySelector('button[type="submit"]') as HTMLButtonElement
    expect(button.disabled).toBe(false)
  })

  it('re-triggers the preset on the same prompt when token bumps', async () => {
    const { container, rerender } = render(PromptBox, {
      props: { presetPrompt: 'Q1?', presetToken: 1 },
    })
    await waitFor(() => {
      expect((container.querySelector('textarea') as HTMLTextAreaElement).value).toBe('Q1?')
    })
    // User edits the textarea.
    const ta = container.querySelector('textarea') as HTMLTextAreaElement
    await fireEvent.input(ta, { target: { value: 'edited' } })
    expect(ta.value).toBe('edited')

    // Parent clicks the same question again — token bumps, prompt stays.
    await rerender({ presetPrompt: 'Q1?', presetToken: 2 })

    await waitFor(() => {
      expect((container.querySelector('textarea') as HTMLTextAreaElement).value).toBe('Q1?')
    })
  })
})
