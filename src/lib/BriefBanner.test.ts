import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/svelte'
import BriefBanner from './BriefBanner.svelte'

describe('BriefBanner', () => {
  it('shows the briefing date', () => {
    const { container } = render(BriefBanner, { props: { date: '2026-05-28' } })
    expect(container.textContent).toMatch(/2026-05-28/)
    expect(container.textContent).toMatch(/briefing/i)
  })

  it('links to the briefing url when provided', () => {
    const { container } = render(BriefBanner, {
      props: { date: '2026-05-28', url: 'https://example.com/briefing.md' },
    })
    const link = container.querySelector('a')
    expect(link).toBeTruthy()
    expect(link?.getAttribute('href')).toBe('https://example.com/briefing.md')
  })

  it('shows the date without a link when url is omitted', () => {
    const { container } = render(BriefBanner, { props: { date: '2026-05-28' } })
    expect(container.querySelector('a')).toBeNull()
    expect(container.textContent).toMatch(/2026-05-28/)
  })
})
