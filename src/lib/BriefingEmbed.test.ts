import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/svelte'
import BriefingEmbed from './BriefingEmbed.svelte'

const ok = (body: string, contentType: string, status = 200) =>
  new Response(body, { status, headers: { 'content-type': contentType } })

const HTML_BODY =
  '<!doctype html><html><body><h1>Briefing — 2026-05-29</h1></body></html>'
const MD_BODY = '# Briefing — 2026-05-29\n\nbody'

function fetchSpyFor(htmlBody: string, mdBody: string) {
  return vi.fn(async (url: string) => {
    if (url.endsWith('.html')) return ok(htmlBody, 'text/html')
    if (url.endsWith('.md')) return ok(mdBody, 'text/markdown')
    return ok('not found', 'text/plain', 404)
  })
}

describe('BriefingEmbed', () => {
  beforeEach(() => vi.unstubAllGlobals())
  afterEach(() => vi.unstubAllGlobals())

  it('renders the toggle with HTML and Markdown options', async () => {
    vi.stubGlobal('fetch', fetchSpyFor(HTML_BODY, MD_BODY))
    const { container } = render(BriefingEmbed)
    const buttons = container.querySelectorAll('.toggle button')
    expect(buttons.length).toBe(2)
    expect(buttons[0].textContent).toMatch(/HTML/i)
    expect(buttons[1].textContent).toMatch(/Markdown/i)
  })

  it('mounts with HTML mode, fetches the .html, and renders an iframe with srcdoc', async () => {
    const spy = fetchSpyFor(HTML_BODY, MD_BODY)
    vi.stubGlobal('fetch', spy)
    const { container } = render(BriefingEmbed)
    await waitFor(() => {
      const iframe = container.querySelector('iframe') as HTMLIFrameElement | null
      expect(iframe).toBeTruthy()
      expect(iframe!.getAttribute('srcdoc')).toContain('Briefing — 2026-05-29')
    })
    // Should have fetched only the .html — the .md is lazy.
    const urls = spy.mock.calls.map((c) => c[0])
    expect(urls.some((u) => u.endsWith('.html'))).toBe(true)
    expect(urls.every((u) => !u.endsWith('.md'))).toBe(true)
  })

  it('switches to Markdown mode, fetches the .md, and renders the source in <pre>', async () => {
    vi.stubGlobal('fetch', fetchSpyFor(HTML_BODY, MD_BODY))
    const { container } = render(BriefingEmbed)
    await waitFor(() => {
      expect(container.querySelector('iframe')).toBeTruthy()
    })
    const buttons = container.querySelectorAll('.toggle button')
    await fireEvent.click(buttons[1]) // Markdown
    await waitFor(() => {
      const pre = container.querySelector('pre.md-source')
      expect(pre).toBeTruthy()
      expect(pre!.textContent).toContain('# Briefing — 2026-05-29')
    })
  })

  it('caches each format so a toggle does not re-fetch', async () => {
    const spy = fetchSpyFor(HTML_BODY, MD_BODY)
    vi.stubGlobal('fetch', spy)
    const { container } = render(BriefingEmbed)
    await waitFor(() => {
      expect(container.querySelector('iframe')).toBeTruthy()
    })
    const buttons = container.querySelectorAll('.toggle button')
    await fireEvent.click(buttons[1]) // MD
    await waitFor(() => {
      expect(container.querySelector('pre.md-source')).toBeTruthy()
    })
    await fireEvent.click(buttons[0]) // HTML — should not re-fetch
    await fireEvent.click(buttons[1]) // MD again — should not re-fetch
    const calls = spy.mock.calls.map((c) => c[0])
    const htmlHits = calls.filter((u) => u.endsWith('.html')).length
    const mdHits = calls.filter((u) => u.endsWith('.md')).length
    expect(htmlHits).toBe(1)
    expect(mdHits).toBe(1)
  })

  it('shows an error when the fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ok('boom', 'text/plain', 502)))
    const { container } = render(BriefingEmbed)
    await waitFor(() => {
      expect(container.textContent).toMatch(/Briefing unreachable/)
    })
  })

  it('collapse button hides the body and keeps the header', async () => {
    vi.stubGlobal('fetch', fetchSpyFor(HTML_BODY, MD_BODY))
    const { container } = render(BriefingEmbed)
    await waitFor(() => {
      expect(container.querySelector('iframe')).toBeTruthy()
    })
    const collapseBtn = container.querySelector(
      '.window-controls button[aria-label="Collapse"]',
    ) as HTMLButtonElement
    expect(collapseBtn).toBeTruthy()
    await fireEvent.click(collapseBtn)
    // Body is gone; header (h2) is still there.
    expect(container.querySelector('iframe')).toBeNull()
    expect(container.querySelector('pre.md-source')).toBeNull()
    expect(container.querySelector('h2')?.textContent).toMatch(/Today's briefing/)
    expect(container.querySelector('.briefing-embed.collapsed')).toBeTruthy()
    // Toggling back restores the body.
    const expandBtn = container.querySelector(
      '.window-controls button[aria-label="Expand"]',
    ) as HTMLButtonElement
    await fireEvent.click(expandBtn)
    await waitFor(() => {
      expect(container.querySelector('iframe')).toBeTruthy()
    })
  })

  it('full-page button applies the .full-page class and Escape exits', async () => {
    vi.stubGlobal('fetch', fetchSpyFor(HTML_BODY, MD_BODY))
    const { container } = render(BriefingEmbed)
    await waitFor(() => {
      expect(container.querySelector('iframe')).toBeTruthy()
    })
    const fpBtn = container.querySelector(
      '.window-controls button[aria-label="Full page"]',
    ) as HTMLButtonElement
    expect(fpBtn).toBeTruthy()
    await fireEvent.click(fpBtn)
    expect(container.querySelector('.briefing-embed.full-page')).toBeTruthy()
    // Escape key exits full-page (UX: same as native modal pattern).
    await fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => {
      expect(container.querySelector('.briefing-embed.full-page')).toBeNull()
    })
  })

  it('opening full-page from a collapsed state un-collapses', async () => {
    vi.stubGlobal('fetch', fetchSpyFor(HTML_BODY, MD_BODY))
    const { container } = render(BriefingEmbed)
    await waitFor(() => {
      expect(container.querySelector('iframe')).toBeTruthy()
    })
    await fireEvent.click(
      container.querySelector(
        '.window-controls button[aria-label="Collapse"]',
      ) as HTMLButtonElement,
    )
    expect(container.querySelector('iframe')).toBeNull()
    // Now hit full-page — the body should re-appear.
    await fireEvent.click(
      container.querySelector(
        '.window-controls button[aria-label="Full page"]',
      ) as HTMLButtonElement,
    )
    await waitFor(() => {
      expect(container.querySelector('iframe')).toBeTruthy()
      expect(container.querySelector('.briefing-embed.full-page')).toBeTruthy()
    })
  })
})
