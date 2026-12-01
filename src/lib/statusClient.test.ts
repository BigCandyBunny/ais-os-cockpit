import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchStatus } from './statusClient'
import type { StatusPayload } from './types'

const samplePayload: StatusPayload = {
  brief: { date: '2026-12-01', url: 'https://example.com/latest.md' },
}

const okResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

describe('fetchStatus', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the parsed payload when the endpoint responds 200', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okResponse(samplePayload)))

    const got = await fetchStatus('http://macmini.tailnet/api/status')

    expect(got).toEqual(samplePayload)
  })

  it('calls fetch with the provided url', async () => {
    const fetchSpy = vi.fn(async () => okResponse(samplePayload))
    vi.stubGlobal('fetch', fetchSpy)

    await fetchStatus('http://macmini.tailnet/api/status')

    expect(fetchSpy).toHaveBeenCalledWith('http://macmini.tailnet/api/status', expect.any(Object))
  })

  it('throws when the endpoint responds non-2xx', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okResponse('boom', 500)))

    await expect(fetchStatus('http://macmini.tailnet/api/status')).rejects.toThrow(/500|status/i)
  })

  it('throws when the body is not valid JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('not json', { status: 200 })))

    await expect(fetchStatus('http://macmini.tailnet/api/status')).rejects.toThrow()
  })
})
