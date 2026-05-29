<script lang="ts">
  import { onMount, onDestroy } from 'svelte'

  type Mode = 'html' | 'md'

  const API_BASE =
    import.meta.env.VITE_BRIEF_EMBED_API_URL ?? '/api/briefings/latest'

  let mode: Mode = $state('html')
  // Cache each format separately so toggling back doesn't re-fetch.
  let cache: Record<Mode, string | null> = $state({ html: null, md: null })
  let loading: boolean = $state(false)
  let error: string | null = $state(null)
  // Window-management state: collapsed hides body (keeps header); fullPage
  // overlays the whole viewport. They're independent — full-page also
  // implicitly expands a collapsed section.
  let collapsed: boolean = $state(false)
  let fullPage: boolean = $state(false)

  async function loadIfMissing(m: Mode): Promise<void> {
    if (cache[m] !== null) return
    loading = true
    error = null
    try {
      const r = await fetch(`${API_BASE}.${m}`, {
        headers: { Accept: m === 'html' ? 'text/html' : 'text/markdown' },
      })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      cache[m] = await r.text()
    } catch (e) {
      error = e instanceof Error ? e.message : String(e)
    } finally {
      loading = false
    }
  }

  onMount(() => {
    void loadIfMissing(mode)
  })

  function pick(m: Mode) {
    mode = m
    void loadIfMissing(m)
  }

  function toggleCollapse() {
    collapsed = !collapsed
  }

  function toggleFullPage() {
    fullPage = !fullPage
    if (fullPage) collapsed = false
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && fullPage) {
      fullPage = false
    }
  }

  onMount(() => {
    window.addEventListener('keydown', onKey)
  })
  onDestroy(() => {
    window.removeEventListener('keydown', onKey)
  })

  // Show the body only when not collapsed (or when full-page, which forces
  // it visible — see toggleFullPage).
  let showBody = $derived(!collapsed)
</script>

<section
  class="briefing-embed"
  class:collapsed
  class:full-page={fullPage}
  aria-label="Today's briefing"
>
  <header>
    <div class="title">
      <h2>Today's briefing</h2>
      <p class="hint">From <code>briefings/latest</code> — the same artifact the iPad reads at 06:01.</p>
    </div>
    <div class="controls">
      <div class="toggle" role="tablist" aria-label="Briefing format">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'html'}
          class:active={mode === 'html'}
          onclick={() => pick('html')}
        >HTML</button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'md'}
          class:active={mode === 'md'}
          onclick={() => pick('md')}
        >Markdown</button>
      </div>
      <div class="window-controls" aria-label="Window controls">
        <button
          type="button"
          class="icon"
          aria-label={collapsed ? 'Expand' : 'Collapse'}
          aria-pressed={collapsed}
          title={collapsed ? 'Expand' : 'Collapse'}
          onclick={toggleCollapse}
        >{collapsed ? '+' : '−'}</button>
        <button
          type="button"
          class="icon"
          aria-label={fullPage ? 'Exit full page' : 'Full page'}
          aria-pressed={fullPage}
          title={fullPage ? 'Exit full page (Esc)' : 'Full page'}
          onclick={toggleFullPage}
        >{fullPage ? '×' : '⛶'}</button>
      </div>
    </div>
  </header>

  {#if showBody}
    {#if error}
      <p class="error" role="alert">Briefing unreachable: {error}</p>
    {:else if loading && !cache[mode]}
      <p class="loading">Loading briefing…</p>
    {:else if cache[mode]}
      {#if mode === 'html'}
        <iframe
          title="Briefing — HTML"
          srcdoc={cache.html ?? ''}
          sandbox="allow-same-origin allow-popups"
        ></iframe>
      {:else}
        <pre class="md-source">{cache.md}</pre>
      {/if}
    {/if}
  {/if}
</section>

<style>
  .briefing-embed {
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    padding: 1.25rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .title h2 {
    font-family: var(--serif-display);
    font-weight: 400;
    font-size: 1.2rem;
    color: var(--accent);
    margin: 0;
    font-variation-settings: 'SOFT' 0, 'WONK' 0;
  }

  .hint {
    margin: 0.25rem 0 0;
    font-size: 0.78rem;
    color: var(--text);
    opacity: 0.7;
  }

  .hint code {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.78rem;
    background: rgba(255, 255, 255, 0.05);
    padding: 0 0.3rem;
  }

  .toggle {
    display: inline-flex;
    border: 1px solid var(--accent);
  }

  .toggle button {
    font-family: inherit;
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.4rem 0.85rem;
    background: transparent;
    color: var(--accent);
    border: none;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }

  .toggle button + button {
    border-left: 1px solid var(--accent);
  }

  .toggle button.active {
    background: var(--accent);
    color: var(--bg);
  }

  .controls {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
  }

  .window-controls {
    display: inline-flex;
    border: 1px solid var(--border);
  }

  .window-controls .icon {
    font-family: inherit;
    font-size: 1rem;
    line-height: 1;
    width: 2rem;
    height: 1.85rem;
    padding: 0;
    background: transparent;
    color: var(--accent);
    border: none;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }

  .window-controls .icon + .icon {
    border-left: 1px solid var(--border);
  }

  .window-controls .icon:hover {
    background: var(--accent);
    color: var(--bg);
  }

  .briefing-embed.full-page {
    position: fixed;
    inset: 0;
    z-index: 100;
    margin: 0;
    border: none;
    border-radius: 0;
    max-width: none;
    background: var(--bg);
    overflow: auto;
  }

  .briefing-embed.full-page iframe,
  .briefing-embed.full-page .md-source {
    flex: 1;
    height: auto;
    max-height: none;
    min-height: 0;
  }

  iframe {
    width: 100%;
    height: 70vh;
    min-height: 420px;
    border: 1px solid var(--border);
    background: var(--bg);
  }

  .md-source {
    max-height: 70vh;
    overflow: auto;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text-h);
    padding: 1rem 1.2rem;
    margin: 0;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.82rem;
    line-height: 1.55;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .loading,
  .error {
    margin: 0;
    font-size: 0.85rem;
    opacity: 0.85;
  }

  .error {
    color: var(--accent);
    opacity: 1;
  }
</style>
