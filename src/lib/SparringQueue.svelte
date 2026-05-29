<script lang="ts">
  import { onMount } from 'svelte'
  import { fetchQuestions } from './questionsClient'

  const QUESTIONS_URL = import.meta.env.VITE_QUESTIONS_API_URL ?? '/api/questions'

  // Parent (App.svelte) bumps a token + sets presetPrompt on PromptBox when
  // we call onAsk; that's how a click here lands as a filled-in textarea above.
  let { onAsk }: { onAsk: (q: string) => void } = $props()

  let questions: string[] = $state([])
  let loading: boolean = $state(true)
  let error: string | null = $state(null)

  onMount(async () => {
    try {
      const r = await fetchQuestions(QUESTIONS_URL)
      // Defensive: a fetch that returns the wrong shape (e.g. a status
      // payload, as happens when tests stub a single global fetch for the
      // whole tree) shouldn't crash the render — treat it as empty queue.
      questions = Array.isArray(r.questions) ? r.questions : []
    } catch (e) {
      error = e instanceof Error ? e.message : String(e)
    } finally {
      loading = false
    }
  })
</script>

{#if error}
  <p class="error" role="alert">Sparring queue unreachable: {error}</p>
{:else if !loading && questions.length > 0}
  <section class="sparring" aria-label="Today's sparring queue">
    <header>
      <h2>Today's sparring ({questions.length})</h2>
      <p class="hint">Auto-derived from your calendar + ClickUp deviations. Click to load into the box above.</p>
    </header>
    <ul>
      {#each questions as q}
        <li>
          <p class="q">{q}</p>
          <button type="button" onclick={() => onAsk(q)}>Ask deeper</button>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .sparring {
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

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
  }

  li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.85rem;
    align-items: start;
    padding: 0.7rem 0;
    border-top: 1px solid var(--border);
  }

  li:first-child {
    border-top: none;
    padding-top: 0;
  }

  .q {
    margin: 0;
    font-size: 0.92rem;
    line-height: 1.45;
    color: var(--text-h);
  }

  button {
    font-family: inherit;
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.4rem 0.85rem;
    background: transparent;
    color: var(--accent);
    border: 1px solid var(--accent);
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s, color 0.15s;
  }

  button:hover {
    background: var(--accent);
    color: var(--bg);
  }

  .error {
    color: var(--accent);
    margin: 0;
    font-size: 0.85rem;
    opacity: 0.85;
  }
</style>
