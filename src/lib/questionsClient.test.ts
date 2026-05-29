import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchQuestions } from './questionsClient'
import type { QuestionsResponse } from './types'

const sample: QuestionsResponse = {
  questions: ['Q1?', 'Q2?'],
  updated_at: 1780000000,
}

const okJson = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

describe('fetchQuestions', () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => vi.unstubAllGlobals())

  it('GETs the URL and returns the parsed response', async () => {
    const fetchSpy = vi.fn(async () => okJson(sample))
    vi.stubGlobal('fetch', fetchSpy)

    const got = await fetchQuestions('/api/questions')

    expect(fetchSpy).toHaveBeenCalledWith('/api/questions', expect.objectContaining({
      headers: { Accept: 'application/json' },
    }))
    expect(got.questions).toEqual(['Q1?', 'Q2?'])
    expect(got.updated_at).toBe(1780000000)
  })

  it('handles an empty queue (day-1 state)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ questions: [] })))
    const got = await fetchQuestions('/api/questions')
    expect(got.questions).toEqual([])
    expect(got.updated_at).toBeUndefined()
  })

  it('throws on non-2xx', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okJson({ error: 'boom' }, 500)))
    await expect(fetchQuestions('/api/questions')).rejects.toThrow(/500|failed/i)
  })
})
