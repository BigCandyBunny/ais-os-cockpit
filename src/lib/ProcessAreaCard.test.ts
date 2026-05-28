import { describe, expect, it } from 'vitest'
import { render, within } from '@testing-library/svelte'
import ProcessAreaCard from './ProcessAreaCard.svelte'
import type { AreaStatus } from './types'

const clean: AreaStatus = {
  counts: { open: 2, done: 5 },
  overdue: [],
  stalled: [],
}

const noisy: AreaStatus = {
  counts: { open: 4, done: 1 },
  overdue: [{ id: 't1', name: 'late task' }],
  stalled: [
    { id: 't2', name: 'stalled A' },
    { id: 't3', name: 'stalled B' },
  ],
}

describe('ProcessAreaCard', () => {
  it('renders the area name as a heading', () => {
    const { container } = render(ProcessAreaCard, { props: { area: 'Projects', status: clean } })
    const card = container.querySelector('[aria-label="Projects"]')
    expect(card).toBeTruthy()
    expect(within(card as HTMLElement).getByRole('heading')).toBeTruthy()
    expect((card as HTMLElement).textContent).toMatch(/Projects/)
  })

  it('shows open and done counts', () => {
    const { container } = render(ProcessAreaCard, { props: { area: 'Projects', status: clean } })
    const card = container.querySelector('[aria-label="Projects"]') as HTMLElement
    const openEl = card.querySelector('[data-counter="open"]')
    const doneEl = card.querySelector('[data-counter="done"]')
    expect(openEl?.textContent).toMatch(/2/)
    expect(doneEl?.textContent).toMatch(/5/)
  })

  it('marks the card clean when there are no deviations', () => {
    const { container } = render(ProcessAreaCard, { props: { area: 'Projects', status: clean } })
    const card = container.querySelector('[aria-label="Projects"]') as HTMLElement
    expect(card.dataset.state).toBe('clean')
    expect(card.querySelector('[data-badge="overdue"]')).toBeNull()
    expect(card.querySelector('[data-badge="stalled"]')).toBeNull()
  })

  it('shows overdue + stalled badges with counts when present', () => {
    const { container } = render(ProcessAreaCard, { props: { area: 'Marketing', status: noisy } })
    const card = container.querySelector('[aria-label="Marketing"]') as HTMLElement
    expect(card.dataset.state).toBe('deviating')
    expect(card.querySelector('[data-badge="overdue"]')?.textContent).toMatch(/1/)
    expect(card.querySelector('[data-badge="stalled"]')?.textContent).toMatch(/2/)
  })

  it('links the heading to the ClickUp space when status.url is set', () => {
    const linked: AreaStatus = { ...clean, url: 'https://app.clickup.com/123/v/o/s/456' }
    const { container } = render(ProcessAreaCard, { props: { area: 'Projects', status: linked } })
    const card = container.querySelector('[aria-label="Projects"]') as HTMLElement
    const link = card.querySelector('header a') as HTMLAnchorElement | null
    expect(link).toBeTruthy()
    expect(link?.getAttribute('href')).toBe('https://app.clickup.com/123/v/o/s/456')
    expect(link?.getAttribute('target')).toBe('_blank')
    expect(link?.textContent).toMatch(/Projects/)
  })

  it('renders the heading without an anchor when status.url is omitted', () => {
    const { container } = render(ProcessAreaCard, { props: { area: 'Projects', status: clean } })
    const card = container.querySelector('[aria-label="Projects"]') as HTMLElement
    expect(card.querySelector('header a')).toBeNull()
    expect(card.textContent).toMatch(/Projects/)
  })
})
