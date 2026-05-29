import type { QuestionsResponse } from './types'

export async function fetchQuestions(url: string): Promise<QuestionsResponse> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) {
    throw new Error(`questions fetch failed: HTTP ${res.status}`)
  }
  return (await res.json()) as QuestionsResponse
}
