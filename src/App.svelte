<script lang="ts">
</script>

<div class="app">
  <header>
    <h1>AIS-OS Cockpit</h1>
    <p class="subtitle">Operating model status</p>
  </header>
  <main>
    <p class="loading">Loading status…</p>
  </main>
</div>

<style>
  .app {
    min-height: 100vh;
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem var(--section-gutter);
  }

  header {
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

  .loading {
    opacity: 0.6;
  }
</style>
