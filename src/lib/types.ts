export interface BriefRef {
  date: string
  url?: string
}

export interface StatusPayload {
  brief?: BriefRef
}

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
