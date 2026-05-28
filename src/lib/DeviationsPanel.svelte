<script lang="ts">
  import type { AreaStatus, TaskRef } from './types'

  let { areas }: { areas: Record<string, AreaStatus> } = $props()

  interface FlatItem {
    area: string
    task: TaskRef
  }

  const overdue = $derived(
    Object.entries(areas).flatMap(([area, s]) =>
      s.overdue.map((task) => ({ area, task })),
    ) as FlatItem[],
  )

  const stalled = $derived(
    Object.entries(areas).flatMap(([area, s]) =>
      s.stalled.map((task) => ({ area, task })),
    ) as FlatItem[],
  )

  const allClear = $derived(overdue.length === 0 && stalled.length === 0)
</script>

<section class="deviations" aria-label="Back on track">
  <header>
    <h2>Back on track</h2>
  </header>

  {#if allClear}
    <p class="all-clear">All clear — no deviations.</p>
  {:else}
    {#if overdue.length > 0}
      <div data-section="overdue" class="group">
        <h3>Overdue ({overdue.length})</h3>
        <ul>
          {#each overdue as item (item.task.id ?? item.task.name)}
            <li data-deviation="overdue">
              {#if item.task.url}
                <a href={item.task.url} target="_blank" rel="noopener noreferrer" class="task">{item.task.name ?? 'unnamed task'}</a>
              {:else}
                <span class="task">{item.task.name ?? 'unnamed task'}</span>
              {/if}
              <span class="area">{item.area}</span>
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if stalled.length > 0}
      <div data-section="stalled" class="group">
        <h3>Stalled ({stalled.length})</h3>
        <ul>
          {#each stalled as item (item.task.id ?? item.task.name)}
            <li data-deviation="stalled">
              {#if item.task.url}
                <a href={item.task.url} target="_blank" rel="noopener noreferrer" class="task">{item.task.name ?? 'unnamed task'}</a>
              {:else}
                <span class="task">{item.task.name ?? 'unnamed task'}</span>
              {/if}
              <span class="area">{item.area}</span>
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  {/if}
</section>

<style>
  .deviations {
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    padding: 1.25rem 1.5rem;
  }

  header h2 {
    font-family: var(--serif-display);
    font-weight: 400;
    font-size: 1.2rem;
    color: var(--accent);
    margin: 0 0 1rem;
    font-variation-settings: 'SOFT' 0, 'WONK' 0;
  }

  .all-clear {
    color: var(--text);
    opacity: 0.7;
    margin: 0;
  }

  .group {
    margin-top: 0.75rem;
  }

  .group:first-of-type {
    margin-top: 0;
  }

  h3 {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--text);
    opacity: 0.65;
    margin: 0 0 0.5rem;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  li {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    padding: 0.4rem 0;
    border-top: 1px solid var(--border);
  }

  li:first-child {
    border-top: none;
  }

  .task {
    color: var(--text-h);
    font-size: 0.95rem;
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color 0.15s;
  }

  a.task:hover {
    border-bottom-color: var(--accent);
    color: var(--accent);
  }

  .area {
    font-size: 0.7rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
    opacity: 0.75;
    white-space: nowrap;
  }
</style>
