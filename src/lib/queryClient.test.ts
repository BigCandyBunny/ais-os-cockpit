import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { postQuery } from './queryClient'
import type { QueryResponse } from './types'

const sample: QueryResponse = {
  prompt: 'Test?',
  kh: 'KH says hi.',
  web: 'Web says today.',
  verified_urls: [],
}

const okJson = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

describe('postQuery', () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => vi.unstubAllGlobals())

  it('POSTs the prompt and returns the parsed response', async () => {
    const fetchSpy = vi.fn(async () => okJson(sample))
    vi.stubGlobal('fetch', fetchSpy)

    const got = await postQuery('/api/query', 'Test?')

    expect(fetchSpy).toHaveBeenCalledWith('/api/query', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ prompt: 'Test?' }),
    }))
    expect(got.kh).toBe('KH says hi.')
    expect(got.web).toBe('Web says today.')
  })

  it('throws on non-2xx', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ error: 'boom' }, 500)))
    await expect(postQuery('/api/query', 'Q')).rejects.toThrow(/500|failed/i)
  })
})
