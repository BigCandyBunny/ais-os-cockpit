import type { QueryResponse } from './types'

export async function postQuery(url: string, prompt: string): Promise<QueryResponse> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ prompt }),
  })
  if (!res.ok) {
    throw new Error(`query failed: HTTP ${res.status}`)
  }
  return (await res.json()) as QueryResponse
}
