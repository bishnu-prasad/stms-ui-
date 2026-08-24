# Base44 Dev Environment — STMS v3

## Stack
- Vite 6 + React 19 + TypeScript, TailwindCSS v4, wouter routing.
- Frontend-only. No backend, database, or external services. No secrets required.

## Running
- `docker compose -f docker-compose.base44.yml up -d` brings up the Vite dev server on host port 3000 (container 5173).
- The compose service runs `npm install` + `npx vite` with the repo bind-mounted, so edits hot-reload.
- Vite config sets `allowedHosts: true` so the preview's external hostname is accepted.

## Verifying
- `curl -sf http://localhost:3000/` returns the app HTML.
- `curl -sf -H "Host: external-preview.example.com" http://localhost:3000/` must also return HTML (external preview check).
