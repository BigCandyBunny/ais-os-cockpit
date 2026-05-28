import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/svelte'
import DeviationsPanel from './DeviationsPanel.svelte'
import type { AreaStatus } from './types'

const empty = (): Record<string, AreaStatus> => ({
  Projects: { counts: { open: 1, done: 0 }, overdue: [], stalled: [] },
  DemoCases: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
  Marketing: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
  Accounting: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
})

const withDeviations = (): Record<string, AreaStatus> => ({
  Projects: {
    counts: { open: 2, done: 0 },
    overdue: [{ id: 'p1', name: 'late project task' }],
    stalled: [],
  },
  DemoCases: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
  Marketing: {
    counts: { open: 4, done: 1 },
    overdue: [],
    stalled: [
      { id: 'm1', name: 'silent marketing item' },
      { id: 'm2', name: 'another silent item' },
    ],
  },
  Accounting: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
})

describe('DeviationsPanel', () => {
  it('shows an "all clear" message when no area has deviations', () => {
    const { container } = render(DeviationsPanel, { props: { areas: empty() } })
    const panel = container.querySelector('[aria-label="Back on track"]') as HTMLElement
    expect(panel).toBeTruthy()
    expect(panel.textContent).toMatch(/all clear|no deviation/i)
    expect(panel.querySelectorAll('[data-deviation="overdue"]').length).toBe(0)
    expect(panel.querySelectorAll('[data-deviation="stalled"]').length).toBe(0)
  })

  it('lists each overdue task with its area', () => {
    const { container } = render(DeviationsPanel, { props: { areas: withDeviations() } })
    const overdueItems = container.querySelectorAll('[data-deviation="overdue"]')
    expect(overdueItems.length).toBe(1)
    expect(overdueItems[0].textContent).toMatch(/late project task/)
    expect(overdueItems[0].textContent).toMatch(/Projects/)
  })

  it('lists each stalled task with its area', () => {
    const { container } = render(DeviationsPanel, { props: { areas: withDeviations() } })
    const stalledItems = container.querySelectorAll('[data-deviation="stalled"]')
    expect(stalledItems.length).toBe(2)
    expect(stalledItems[0].textContent).toMatch(/Marketing/)
    expect(Array.from(stalledItems).some(el => /silent marketing item/.test(el.textContent ?? ''))).toBe(true)
    expect(Array.from(stalledItems).some(el => /another silent item/.test(el.textContent ?? ''))).toBe(true)
  })

  it('separates overdue and stalled into distinct subsections', () => {
    const { container } = render(DeviationsPanel, { props: { areas: withDeviations() } })
    const overdueSection = container.querySelector('[data-section="overdue"]')
    const stalledSection = container.querySelector('[data-section="stalled"]')
    expect(overdueSection).toBeTruthy()
    expect(stalledSection).toBeTruthy()
  })

  it('wraps task names in links when task.url is set', () => {
    const withUrls: Record<string, AreaStatus> = {
      Projects: { counts: { open: 1, done: 0 }, overdue: [], stalled: [] },
      DemoCases: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
      Marketing: {
        counts: { open: 4, done: 1 },
        overdue: [{ id: 't1', name: 'late item', url: 'https://app.clickup.com/t/t1' }],
        stalled: [{ id: 't2', name: 'silent item', url: 'https://app.clickup.com/t/t2' }],
      },
      Accounting: { counts: { open: 0, done: 0 }, overdue: [], stalled: [] },
    }
    const { container } = render(DeviationsPanel, { props: { areas: withUrls } })
    const overdueLink = container.querySelector('[data-deviation="overdue"] a') as HTMLAnchorElement | null
    const stalledLink = container.querySelector('[data-deviation="stalled"] a') as HTMLAnchorElement | null
    expect(overdueLink?.getAttribute('href')).toBe('https://app.clickup.com/t/t1')
    expect(overdueLink?.getAttribute('target')).toBe('_blank')
    expect(overdueLink?.textContent).toMatch(/late item/)
    expect(stalledLink?.getAttribute('href')).toBe('https://app.clickup.com/t/t2')
    expect(stalledLink?.textContent).toMatch(/silent item/)
  })

  it('shows plain task name when task.url is omitted', () => {
    const { container } = render(DeviationsPanel, { props: { areas: withDeviations() } })
    const overdueItem = container.querySelector('[data-deviation="overdue"]') as HTMLElement
    expect(overdueItem.querySelector('a')).toBeNull()
    expect(overdueItem.textContent).toMatch(/late project task/)
  })
})
