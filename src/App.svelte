<script lang="ts">
  import { onMount } from 'svelte'
  import { fetchStatus } from './lib/statusClient'
  import { PROCESS_AREAS } from './lib/types'
  import type { AreaStatus, StatusPayload } from './lib/types'
  import ProcessAreaCard from './lib/ProcessAreaCard.svelte'
  import DeviationsPanel from './lib/DeviationsPanel.svelte'
  import BriefBanner from './lib/BriefBanner.svelte'
  import PromptBox from './lib/PromptBox.svelte'
  import SparringQueue from './lib/SparringQueue.svelte'
  import BriefingEmbed from './lib/BriefingEmbed.svelte'

  const STATUS_URL = import.meta.env.VITE_STATUS_API_URL ?? '/api/status'

  let status: StatusPayload | null = $state(null)
  let error: string | null = $state(null)

  // Bridge SparringQueue → PromptBox. Token bumps on each click so the
  // PromptBox $effect fires even when the same question is asked twice.
  let presetPrompt: string = $state('')
  let presetToken: number = $state(0)

  function askDeeper(q: string) {
    presetPrompt = q
    presetToken += 1
  }

  const emptyArea: AreaStatus = { counts: { open: 0, done: 0 }, overdue: [], stalled: [] }

  onMount(async () => {
    try {
      status = await fetchStatus(STATUS_URL)
    } catch (e) {
      error = e instanceof Error ? e.message : String(e)
    }
  })
</script>

<div class="app">
  <header class="cockpit-header">
    <h1>AIS-OS Cockpit</h1>
    <p class="subtitle">Operating model status</p>
  </header>

  <main>
    {#if error}
      <p class="error">Failed to load status: {error}</p>
    {:else if status === null}
      <p class="loading">Loading status…</p>
    {:else}
      {#if status.brief}
        <BriefBanner date={status.brief.date} url={status.brief.url} />
      {/if}

      <div class="cards">
        {#each PROCESS_AREAS as area (area)}
          <ProcessAreaCard {area} status={status.areas[area] ?? emptyArea} />
        {/each}
      </div>

      <DeviationsPanel areas={status.areas} />
    {/if}

    <SparringQueue onAsk={askDeeper} />
    <BriefingEmbed />
    <PromptBox {presetPrompt} {presetToken} />
  </main>
</div>

<style>
  .app {
    min-height: 100vh;
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem var(--section-gutter);
  }

  .cockpit-header {
    border-bottom: 1px solid var(--border);
    padding-bottom: 1rem;
    margin-bottom: 2rem;
  }

  h1 {
    font-family: var(--serif-display);
    font-weight: 400;
    color: var(--accent);
    margin: 0;
    font-size: clamp(1.6rem, 3vw, 2.4rem);
    font-variation-settings: 'SOFT' 0, 'WONK' 0, 'opsz' 144;
  }

  .subtitle {
    color: var(--text);
    opacity: 0.65;
    margin: 0.25rem 0 0;
    font-size: 0.8rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  main {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
  }

  .loading,
  .error {
    margin: 0;
    opacity: 0.7;
  }

  .error {
    color: var(--accent);
    opacity: 1;
  }
</style>
