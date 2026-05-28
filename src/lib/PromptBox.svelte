<script lang="ts">
  import { postQuery } from './queryClient'
  import { renderMarkdown } from './renderMarkdown'
  import type { QueryResponse, VerifiedUrl } from './types'

  const QUERY_URL = import.meta.env.VITE_QUERY_API_URL ?? '/api/query'

  let prompt: string = $state('')
  let loading: boolean = $state(false)
  let error: string | null = $state(null)
  let result: QueryResponse | null = $state(null)

  async function submit() {
    const trimmed = prompt.trim()
    if (!trimmed || loading) return
    loading = true
    error = null
    result = null
    try {
      result = await postQuery(QUERY_URL, trimmed)
    } catch (e) {
      error = e instanceof Error ? e.message : String(e)
    } finally {
      loading = false
    }
  }

  function verdict(v: VerifiedUrl): { mark: string; cls: string } {
    if (v.status === 200) return { mark: '✓', cls: 'ok' }
    if (v.status !== null && v.status >= 400) return { mark: '✗', cls: 'bad' }
    if (v.status === null) return { mark: '✗', cls: 'bad' }
    return { mark: '·', cls: 'warn' }
  }
</script>

<section class="prompt-box" aria-label="Ask AIOS">
  <header>
    <h2>Ask AIOS</h2>
    <p class="hint">Knowledge hub first, then a current web search using that context.</p>
  </header>

  <form on:submit|preventDefault={submit}>
    <textarea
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

  header h2 {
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
