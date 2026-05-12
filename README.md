# symphony-dashboard

React + Bun dashboard for [Symphony](https://github.com/openai/symphony), the
Elixir/OTP agent orchestration runtime. Replaces Symphony's bundled Phoenix
LiveView UI with a SPA that polls the JSON API on `:3046` and serves the build
on `:3047` behind a thin Hono proxy.

The dashboard is intended to be vendored as a submodule by
[`symphony-bootstrap`](https://github.com/Kernel-Labs-AI/symphony-bootstrap)
(see Phase 3.5 there); it can also be run standalone against any reachable
Symphony API.

## Layout

- `server.ts` — Bun + Hono entrypoint. Serves the Vite build, proxies
  `/api/v1/*` to the upstream Symphony API, and emits `/config.json` with
  runtime branding so the SPA does not need a rebuild per project.
- `src/` — Vite + React 19 SPA (router, polling hooks, Codex transcript
  rendering, usage ledger view).

## Configuration

The server reads three environment variables at start:

| Variable | Default | Notes |
|----------|---------|-------|
| `PORT` | `3047` | HTTP port for the dashboard. |
| `SYMPHONY_API_URL` | `http://127.0.0.1:3046` | Upstream Phoenix API. |
| `SYMPHONY_PROJECT_NAME` | `symphony` | Brand chrome — appears in the header. |
| `SYMPHONY_LINEAR_URL` | (none) | Optional Linear project link surfaced in the UI. |

`SYMPHONY_PROJECT_NAME` should match the `project_name` in the project's
`WORKFLOW.md` so that branding stays consistent across the bootstrap +
dashboard pair.

## Development

```bash
bun install
bun run dev        # vite dev server on :5173 (proxies /api to :3046)
```

## Production

```bash
bun install
bun run build      # emits dist/
bun run start      # serves dist/ + proxy on :3047
```

The bootstrap project registers this as a `zo` user service so it restarts
with the rest of the Symphony stack.
