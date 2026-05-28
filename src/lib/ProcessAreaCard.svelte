<script lang="ts">
  import type { AreaStatus } from './types'

  let { area, status }: { area: string; status: AreaStatus } = $props()

  const deviating = $derived(status.overdue.length + status.stalled.length > 0)
  const state = $derived(deviating ? 'deviating' : 'clean')
</script>

<article class="area-card" aria-label={area} data-state={state}>
  <header>
    {#if status.url}
      <h2><a href={status.url} target="_blank" rel="noopener noreferrer">{area}</a></h2>
    {:else}
      <h2>{area}</h2>
    {/if}
    {#if deviating}
      <div class="badges">
        {#if status.overdue.length > 0}
          <span class="badge overdue" data-badge="overdue">{status.overdue.length} overdue</span>
        {/if}
        {#if status.stalled.length > 0}
          <span class="badge stalled" data-badge="stalled">{status.stalled.length} stalled</span>
        {/if}
      </div>
    {/if}
  </header>

  <dl class="counts">
    <div class="count">
      <dt>Open</dt>
      <dd data-counter="open">{status.counts.open}</dd>
    </div>
    <div class="count">
      <dt>Done</dt>
      <dd data-counter="done">{status.counts.done}</dd>
    </div>
  </dl>
</article>

<style>
  .area-card {
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    padding: 1.25rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .area-card[data-state='deviating'] {
    border-left: 3px solid var(--accent);
  }

  header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  h2 {
    font-family: var(--serif-display);
    font-weight: 400;
    font-size: 1.3rem;
    color: var(--text-h);
    margin: 0;
    font-variation-settings: 'SOFT' 0, 'WONK' 0;
  }

  h2 a {
    color: var(--accent);
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color 0.15s;
  }

  h2 a:hover {
    border-bottom-color: var(--accent);
  }

  .badges {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }

  .badge {
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.18rem 0.5rem;
    border: 1px solid var(--accent);
    color: var(--accent);
  }

  .badge.stalled {
    opacity: 0.7;
  }

  .counts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin: 0;
  }

  .count {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .count dt {
    font-size: 0.7rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.55;
  }

  .count dd {
    margin: 0;
    font-family: var(--serif-display);
    font-size: 1.6rem;
    color: var(--text-h);
    font-variation-settings: 'SOFT' 0, 'WONK' 0;
    line-height: 1;
  }
</style>
