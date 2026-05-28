import type { StatusPayload } from './types'

export async function fetchStatus(url: string): Promise<StatusPayload> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) {
    throw new Error(`status fetch failed: HTTP ${res.status}`)
  }
  return (await res.json()) as StatusPayload
}
