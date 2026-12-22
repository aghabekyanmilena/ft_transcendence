# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, etc.) working in this repository.

## What this is

**SoundSpace** is the team's ft_transcendence project (42 Common Core, subject v21.2 in
`docs/trancsendence.pdf`): a music streaming platform with synced listening rooms and
collaborative playlists. Product, modules and ownership are in `docs/PROJECT.md`;
runtime flows and the dev process are in `docs/PIPELINE.md`. Read them before working on
a feature.

Status: early scaffold. Only `GET /api/health` and the `User` model exist. There are no
tests, linter or migrations yet; don't claim they exist.

## Commands

```bash
make                    # full stack in Docker → https://localhost:8443 (creates .env if missing)
make down | logs | re | clean
make fclean             # deletes volumes (DB + uploads + certs): ask before running

make install            # npm install in backend/ and frontend/
make dev-db             # postgres on 127.0.0.1:5432 (docker-compose.dev.yml override)
make dev-backend        # tsx watch, http://localhost:3000, loads ../.env
make dev-frontend       # vite, http://localhost:5173, proxies /api and /ws → :3000
make migrate name=<x>   # prisma migrate dev
make studio             # prisma studio

cd frontend && npm run build   # type-check (tsc --noEmit) + vite build
cd backend  && npm run build   # tsc → dist/
```

## Architecture

- **One frontend, one backend, one database.** Each teammate owns a feature slice
  inside the shared apps, never a separate app.
- `nginx/` is the only published service (HTTPS, self-signed cert generated at container
  start into the `certs` volume). Its Dockerfile builds `frontend/` (multi-stage, build
  context = repo root) and serves the static build. It proxies `/api/` and `/ws` to
  `backend:3000`. New HTTP routes must live under `/api/` and WebSocket endpoints under
  `/ws`, otherwise nginx won't route them.
- `backend/`: Fastify + TypeScript, ESM (`"type": "module"`, NodeNext: relative imports
  need a `.js` extension). `src/app.ts` builds the app and decorates `app.prisma`;
  `src/server.ts` listens. Feature code goes in `src/modules/<feature>/` and is
  registered in `app.ts`. The WebSocket server goes in `src/ws/`. The container runs
  `prisma migrate deploy` on start, so committed migrations are applied automatically.
- `backend/prisma/schema.prisma` is the **single shared schema**; its header lists
  which teammate owns which tables. Schema changes need team agreement. Always commit
  the generated migration together with the schema edit.
- Uploaded files live under `STORAGE_DIR` (Docker volume `music_storage` at
  `/app/storage`). Serve them only through backend routes that check access, and
  support HTTP Range (`206`) for audio.
- `frontend/`: React 19 + Vite + Tailwind v4 (`@import "tailwindcss"` in
  `src/index.css`, no tailwind config file). Feature folders in `src/features/<feature>/`
  mirror the backend modules.
- Env: the root `.env` (git-ignored) is used by Compose and by the dev make targets.
  Compose overrides `DATABASE_URL` (host `db`) and `STORAGE_DIR`. Add every new variable
  to `.env.example`.

## Subject rules that get the project rejected (keep them true in every change)

- Everything starts with the single command `make`.
- Every browser connection to the backend goes over HTTPS/WSS. Do not publish ports of
  backend or db in `docker-compose.yml`.
- No errors or warnings in the latest Chrome console.
- Privacy Policy and Terms of Service pages with real content, linked from the UI (footer).
- Validate every form and input on **both** the frontend and the backend.
- Hash and salt passwords. Never commit secrets: they go in `.env`, with `.env.example`
  updated.
- Several users act at the same time without race conditions. Use transactions for
  concurrent writes, e.g. playlist ordering.
- Claimed modules count only if **every** bullet of the subject's module text is met.
  Check `docs/PROJECT.md §3` before calling a module "done".

## Working with this team

- Under the subject's AI rules, each student must be able to explain, and live-modify,
  any code in their slice during evaluation. Keep changes small and readable, explain
  the non-obvious parts, and avoid clever abstractions.
- The README must state how AI was used. When you generate a meaningful piece, remind
  the user to update the README's "Use of AI" section.
- Commit history must show every member's own work. Don't make sweeping commits that
  rewrite other members' areas.
