<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { postQuery } from './queryClient'
  import { renderMarkdown } from './renderMarkdown'
  import { composeShareText, shareOrCopy } from './shareResponse'
  import type { QueryResponse, VerifiedUrl } from './types'

  const QUERY_URL = import.meta.env.VITE_QUERY_API_URL ?? '/api/query'

  // Preset prompt comes from SparringQueue ("Ask deeper" click). The
  // `presetToken` counter forces a re-trigger when the same question is
  // clicked twice — without it, a no-op prop change wouldn't fire the effect.
  let { presetPrompt = '', presetToken = 0 }: {
    presetPrompt?: string
    presetToken?: number
  } = $props()

  let prompt: string = $state('')
  let loading: boolean = $state(false)
  let error: string | null = $state(null)
  let result: QueryResponse | null = $state(null)
  let shareNote: string | null = $state(null)
  let textareaEl: HTMLTextAreaElement | undefined = $state()
  let lastSeenToken = 0
  // Window-management state — same pattern as BriefingEmbed.
  let collapsed: boolean = $state(false)
  let fullPage: boolean = $state(false)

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

  $effect(() => {
    if (presetToken !== lastSeenToken && presetPrompt) {
      lastSeenToken = presetToken
      prompt = presetPrompt
      // Defer focus/scroll until the DOM has the new value.
      setTimeout(() => {
        textareaEl?.focus()
        textareaEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 0)
    }
  })

  async function submit(e?: Event) {
    e?.preventDefault()
    const trimmed = prompt.trim()
    if (!trimmed || loading) return
    loading = true
    error = null
    result = null
    try {
      result = await postQuery(QUERY_URL, trimmed)
    } catch (err) {
      error = err instanceof Error ? err.message : String(err)
    } finally {
      loading = false
    }
  }

  async function share() {
    if (!result) return
    shareNote = null
    const text = composeShareText(result)
    const r = await shareOrCopy(text, `Ask AIOS — ${result.prompt}`)
    if (r.method === 'copy') shareNote = 'Copied to clipboard.'
    else if (r.method === 'failed') shareNote = `Could not share: ${r.error}`
    // 'share' → leave shareNote null; the OS share sheet is its own feedback.
    if (shareNote) setTimeout(() => { shareNote = null }, 3000)
  }

  function verdict(v: VerifiedUrl): { mark: string; cls: string } {
    if (v.status === 200) return { mark: '✓', cls: 'ok' }
    if (v.status !== null && v.status >= 400) return { mark: '✗', cls: 'bad' }
    if (v.status === null) return { mark: '✗', cls: 'bad' }
    return { mark: '·', cls: 'warn' }
  }
</script>

<section
  class="prompt-box"
  class:collapsed
  class:full-page={fullPage}
  aria-label="Ask AIOS"
>
  <header>
    <div class="title">
      <h2>Ask AIOS</h2>
      <p class="hint">Knowledge hub first, then a current web search using that context.</p>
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
  </header>

  {#if !collapsed}
  <form onsubmit={submit}>
    <textarea
      bind:this={textareaEl}
      bind:value={prompt}
      placeholder="Ask anything. The answer comes back in two panes — what your KnowledgeHub knows, then what the web says, informed by it."
      rows="3"
      disabled={loading}
      aria-label="Prompt"
    ></textarea>
    <div class="row">
      <button type="submit" disabled={loading || !prompt.trim()}>
        {loading ? 'Querying…' : 'Send'}
      </button>
      {#if loading}
        <span class="status" data-state="loading">Chain in flight — KH then web (up to ~3 min)</span>
      {/if}
    </div>
  </form>

  {#if error}
    <p class="error" role="alert">Query failed: {error}</p>
  {/if}

  {#if result}
    <div class="actions">
      <button type="button" class="ghost" onclick={share}>Share / copy</button>
      {#if shareNote}<span class="status">{shareNote}</span>{/if}
    </div>

    <article class="response">
      <h3>From your KnowledgeHub</h3>
      <div class="md">{@html renderMarkdown(result.kh)}</div>
    </article>
    <article class="response">
      <h3>From the web (with KH context)</h3>
      <div class="md">{@html renderMarkdown(result.web)}</div>
      {#if result.verified_urls.length > 0}
        <div class="verified" aria-label="Verified sources">
          <h4>Sources verified ({result.verified_urls.length})</h4>
          <ul>
            {#each result.verified_urls as v}
              {@const verd = verdict(v)}
              <li class="vurl" data-state={verd.cls}>
                <span class="vmark">{verd.mark}</span>
                <span class="vstatus">{v.status ?? 'err'}</span>
                <a href={v.url} target="_blank" rel="noopener noreferrer">{v.url}</a>
                {#if v.title}<span class="vtitle">{v.title}</span>{/if}
                {#if v.error}<span class="verror">{v.error}</span>{/if}
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </article>
  {/if}
  {/if}
</section>

<style>
  .prompt-box {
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

  header h2 {
    font-family: var(--serif-display);
    font-weight: 400;
    font-size: 1.2rem;
    color: var(--accent);
    margin: 0;
    font-variation-settings: 'SOFT' 0, 'WONK' 0;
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

  .prompt-box.full-page {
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

  .hint {
    margin: 0.25rem 0 0;
    font-size: 0.78rem;
    color: var(--text);
    opacity: 0.7;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  textarea {
    width: 100%;
    box-sizing: border-box;
    background: var(--input-bg, rgba(255, 255, 255, 0.04));
    color: var(--text-h);
    border: 1px solid var(--border);
    padding: 0.7rem 0.85rem;
    font: inherit;
    font-size: 0.95rem;
    line-height: 1.45;
    resize: vertical;
  }

  textarea:focus {
    outline: none;
    border-color: var(--accent);
  }

  .row {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }

  button {
    font-family: inherit;
    font-size: 0.85rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 0.5rem 1.1rem;
    background: var(--accent);
    color: var(--bg);
    border: 1px solid var(--accent);
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }

  button:hover:not(:disabled) {
    background: transparent;
    color: var(--accent);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    margin-top: 0.5rem;
  }

  button.ghost {
    background: transparent;
    color: var(--accent);
    border: 1px solid var(--accent);
    padding: 0.4rem 0.9rem;
    font-size: 0.78rem;
  }

  button.ghost:hover:not(:disabled) {
    background: var(--accent);
    color: var(--bg);
  }

  .status {
    font-size: 0.78rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text);
    opacity: 0.7;
  }

  .error {
    color: var(--accent);
    margin: 0;
  }

  .response {
    border-top: 1px solid var(--border);
    padding-top: 0.85rem;
  }

  .response h3 {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--text);
    opacity: 0.7;
    margin: 0 0 0.5rem;
  }

  .md {
    font-size: 0.95rem;
    line-height: 1.55;
    color: var(--text-h);
  }

  .md :global(p) { margin: 0.4rem 0; }
  .md :global(strong) { color: var(--accent); }
  .md :global(ul) { margin: 0.4rem 0; padding-left: 1.2rem; }
  .md :global(a) {
    color: var(--accent);
    text-decoration: none;
    border-bottom: 1px solid transparent;
  }
  .md :global(a:hover) { border-bottom-color: var(--accent); }

  .verified {
    margin-top: 1rem;
    padding-top: 0.85rem;
    border-top: 1px dashed var(--border);
  }

  .verified h4 {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--text);
    opacity: 0.7;
    margin: 0 0 0.5rem;
  }

  .verified ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .vurl {
    display: grid;
    grid-template-columns: 1.2rem 2.5rem minmax(0, 1fr);
    gap: 0.5rem;
    align-items: baseline;
    padding: 0.25rem 0;
    font-size: 0.85rem;
    line-height: 1.4;
  }

  .vurl[data-state='ok'] .vmark { color: #6dc16d; }
  .vurl[data-state='bad'] .vmark { color: #d96d6d; }
  .vurl[data-state='warn'] .vmark { color: var(--accent); opacity: 0.6; }

  .vmark { font-weight: 600; }
  .vstatus {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.75rem;
    opacity: 0.7;
  }

  .vurl a {
    color: var(--accent);
    text-decoration: none;
    border-bottom: 1px solid transparent;
    word-break: break-all;
  }
  .vurl a:hover { border-bottom-color: var(--accent); }

  .vtitle {
    grid-column: 3;
    font-size: 0.78rem;
    opacity: 0.75;
    color: var(--text-h);
  }

  .verror {
    grid-column: 3;
    font-size: 0.75rem;
    color: #d96d6d;
    opacity: 0.85;
  }
</style>
