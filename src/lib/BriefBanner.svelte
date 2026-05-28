<script lang="ts">
  let { date, url }: { date: string; url?: string } = $props()
</script>

<aside class="brief-banner">
  <span class="label">Latest briefing</span>
  {#if url}
    <a href={url} target="_blank" rel="noopener noreferrer">{date}</a>
  {:else}
    <span class="date">{date}</span>
  {/if}
</aside>

<style>
  .brief-banner {
    display: flex;
    align-items: baseline;
    gap: 1rem;
    padding: 0.85rem 1.5rem;
    border: 1px solid var(--border);
    background: var(--bg-elevated);
  }

  .label {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--text);
    opacity: 0.6;
  }

  a,
  .date {
    font-family: var(--serif-display);
    font-size: 1.05rem;
    color: var(--text-h);
    font-variation-settings: 'SOFT' 0, 'WONK' 0;
    text-decoration: none;
  }

  a {
    color: var(--accent);
    border-bottom: 1px solid var(--accent);
  }

  a:hover {
    opacity: 0.85;
  }
</style>
