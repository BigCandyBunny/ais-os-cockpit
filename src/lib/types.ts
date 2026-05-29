export interface TaskRef {
  id?: string
  name?: string
  url?: string
}

export interface AreaCounts {
  open: number
  done: number
}

export interface AreaStatus {
  counts: AreaCounts
  overdue: TaskRef[]
  stalled: TaskRef[]
  url?: string
}

export interface Totals {
  open: number
  done: number
  overdue: number
  stalled: number
}

export interface BriefRef {
  date: string
  url?: string
}

export interface StatusPayload {
  areas: Record<string, AreaStatus>
  totals: Totals
  generated_at: string
  brief?: BriefRef
}

export const PROCESS_AREAS = ['Projects', 'DemoCases', 'Marketing', 'Accounting'] as const
export type ProcessArea = (typeof PROCESS_AREAS)[number]

export interface VerifiedUrl {
  url: string
  status: number | null
  final_url?: string
  title?: string
  error?: string
}

export interface QueryResponse {
  prompt: string
  kh: string
  web: string
  verified_urls: VerifiedUrl[]
}

export interface QuestionsResponse {
  questions: string[]
  /** UNIX epoch (seconds) when today-questions.md was last written. Missing
   *  on empty (day-1) responses. */
  updated_at?: number
}
