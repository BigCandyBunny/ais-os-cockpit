# AIS-OS Cockpit

The status surface for the AIS-OS operating model. Live ClickUp state across
the four process areas (Projects / DemoCases / Marketing / Accounting),
deviations flagged, and the morning briefing one click away — served
tailnet-only at `https://jrc-web.tail426763.ts.net/`.

This repo holds the Vite + Svelte 5 SPA. The data pipeline lives in
[BigCandyBunny/AIS-OS](https://github.com/BigCandyBunny/AIS-OS): a Python
status endpoint (`scripts/status_endpoint.py`) reads ClickUp, runs the status
core (`scripts/status_core.py`), and serves the payload. We reach it via an
autossh tunnel from this VM, fronted by `tailscale serve`.

## Stack

- **Svelte 5** + **Vite 8** + **TypeScript** + **Vitest 4** + **@testing-library/svelte**
- Theme borrowed from the just Results homepage (dark blue + light gold;
  Fraunces serif headings, IBM Plex Sans body; auto light-mode swap)
- No runtime dependencies beyond fonts

## What's in `src/`

| File | Role |
|---|---|
| `App.svelte` | Orchestrator — fetches `/api/status` on mount, renders the layout, error/loading states |
| `lib/types.ts` | `StatusPayload`, `AreaStatus`, `TaskRef`, `BriefRef` — the on-the-wire contract |
| `lib/statusClient.ts` | Typed fetch over the status endpoint, throws on non-2xx |
| `lib/ProcessAreaCard.svelte` | One card per process area — counts + overdue/stalled badges; heading links to the ClickUp list/space when known |
| `lib/DeviationsPanel.svelte` | Flat back-on-track list — overdue + stalled items across all areas, each linked to its ClickUp task |
| `lib/BriefBanner.svelte` | Latest briefing date + link |
| `lib/renderMarkdown.ts` | Minimal Markdown→HTML for embedded briefing content |
| `app.css` | Shared theme tokens (`--bg`, `--accent`, `--serif-display`, …) |

## Local dev

```
npm install
npm run dev
```

Defaults to port **5174** (`5173` is `jrc-web` homepage on the same VM). The
Vite dev server proxies `/api/*` to the status endpoint at
`http://192.168.1.15:8765` (override via `STATUS_ENDPOINT`).

Offline fallback: `public/api/status.json` ships a hand-shaped fixture so the
UI renders even when the backend is unreachable. Activate it with
`VITE_STATUS_API_URL=/api/status.json npm run dev`.

## Tests

```
npm test
```

Per-component vitest suites cover `statusClient`, `ProcessAreaCard`,
`DeviationsPanel`, `BriefBanner`, and the `App` orchestration (loading,
error, payload rendering). Tests use behavioral red against a stub before
each implementation.

## Build & deploy

```
npm run build
```

Outputs `dist/`. In production this directory is served at the root of
`tailscale serve` on the same host; the `/api/*` path proxies through the
autossh tunnel to the MacMini-side status endpoint. The end-to-end
deployment runbook (SSH keys, systemd unit, launchd plist, tailscale serve
config) is in
[`AIS-OS/infra/cockpit-install.md`](https://github.com/BigCandyBunny/AIS-OS/blob/main/infra/cockpit-install.md).

## License

MIT.
