# SoundSpace — Flow and Pipeline

Part 1 shows how data moves through the running system. Part 2 shows how the team
builds and ships it.

---

## Part 1 — System flow

### 1.1 Architecture

```
                 Browser (React SPA, HTML5 Audio)
                              │
                     HTTPS :8443 / WSS
                              │
               ┌──────────────▼──────────────┐
               │            nginx            │  TLS termination (self-signed cert)
               │  /      → static React build│
               │  /api/  → backend:3000      │
               │  /ws    → backend:3000 (WS) │
               └──────────────┬──────────────┘
                              │ plain HTTP (internal Docker network)
               ┌──────────────▼──────────────┐
               │       Fastify backend       │
               │  REST modules + WebSocket   │
               └──────┬───────────────┬──────┘
                      │               │
            ┌─────────▼───┐   ┌───────▼────────┐
            │ PostgreSQL  │   │ music_storage  │
            │ via Prisma  │   │ volume: audio, │
            │             │   │ covers, avatars│
            └─────────────┘   └────────────────┘
```

Only nginx publishes a port, and only over HTTPS. The backend and the database are
reachable only inside the Docker network. The subject allows unencrypted traffic there.

### 1.2 Request flows

**Authentication (Anush)**
`register/login form` → client validation → `POST /api/auth/...` → server validation →
password hashed + salted → session created (`sessions`) → session cookie
(`HttpOnly`, `Secure`) → protected routes check the session.

**Upload → stream (Ani)**
1. The upload form checks type and size → `POST /api/songs` (multipart) with a progress bar.
2. The server checks type, size and format again → file saved under `STORAGE_DIR` → metadata row in `songs`.
3. Playback: `<audio src="/api/songs/:id/stream">`. The browser sends `Range: bytes=…`,
   the backend answers `206 Partial Content`, and seeking works without downloading the
   whole file.
4. The backend checks access before serving any file. Uploads are never served as raw
   static files.

**Listening room sync (Milena)**
The server holds the authoritative room state:
`{ trackId, isPlaying, positionMs, updatedAt (server time), queue, members, hostId }`.

```
host clicks pause ─► WS "player:pause" ─► server checks the sender is host
                                              │ updates state, stamps updatedAt
                                              ▼
                     broadcast "room:state" ─► every member's player applies it
```

- Clients compute `expected = positionMs + (now - updatedAt)` while playing, and re-seek
  when they drift more than a small threshold (around 0.5 s).
- A joining member receives the full `room:state` at once.
- On disconnect: remove the member, broadcast to the room, and hand the host role over
  if the host leaves.
- Proposed events: `room:join`, `room:leave`, `room:state`, `player:play|pause|seek|track`
  (host only), `queue:add|remove`, `vote:skip`, `chat:message`. Milena finalizes the
  protocol.

**Collaborative playlist (Milena + Arina)**
An edit (add, remove or reorder a song) → REST/WS → saved in the database first →
broadcast to everyone currently viewing that playlist → their UI updates with no reload.
Concurrent edits must not corrupt the order: do the writes in a transaction.

**Analytics (Milena, with data from everyone)**
Every play writes a `listening_events` row → aggregate queries filtered by date range →
interactive charts → new plays pushed live over WS → export to CSV/PDF.

---

## Part 2 — Development pipeline

### 2.1 Phases

| Phase | Goal | Done when |
|---|---|---|
| **0. Foundation** (week 1, all together) | Agree on scope, stack, Git strategy, **DB schema**, **API naming + response format**, UI conventions | Repo skeleton runs with `make`; schema v1 is migrated |
| **1. Independent work** (week 2) | Anush: register/login · Ani: upload + catalog · Arina: app shell + player layout · Milena: WebSocket setup + room architecture | Each slice works alone |
| **2. Core integration** (week 3) | Connect auth, streaming, player, playlists and search | A user can log in, upload, search, play and build playlists: **the MVP** |
| **3. Social and real-time** (week 4) | Friends, chat, online status, listening rooms, collaborative playlists | Several browsers stay in sync |
| **4. Remaining modules** (week 5+) | Analytics dashboard, then the extra modules (OAuth, i18n, design system, recommendations) | Every claimed module meets **all** of its subject bullets |
| **5. Evaluation prep** | Test concurrent users, Chrome console, upload security, streaming, room sync, permissions; finish the README; rehearse a demo of each module | Fresh clone + `make` works on an evaluation machine |

### 2.2 Phase 0 checklist

- [ ] Final features and MVP scope agreed
- [ ] Technology stack confirmed (see docs/PROJECT.md §2)
- [ ] GitHub repository + branch strategy
- [ ] Initial React frontend
- [ ] Initial Fastify backend
- [ ] PostgreSQL + Prisma configured
- [ ] Initial database schema agreed
- [ ] API endpoint names and response formats agreed
- [ ] Docker Compose configured
- [ ] Shared UI design and component conventions

### 2.3 Git workflow (proposed, confirm as a team)

- `main` always runs with `make`. Nobody pushes directly to it.
- One branch per feature: `<area>/<short-description>`, e.g. `auth/login-form`,
  `music/range-streaming`, `rooms/sync-protocol`.
- Pull request → at least **one** other member reviews → merge. The Tech Lead reviews
  changes to shared parts (`schema.prisma`, `app.ts`, `docker-compose.yml`, `nginx/`).
- Clear, descriptive commit messages. The subject checks that **every member** has
  commits and that work is fairly distributed.
- Schema changes: open a PR with the `schema.prisma` edit + the generated migration and
  get it approved before building on it.

### 2.4 Definition of done for a feature

1. Inputs validated on both frontend and backend.
2. Works with several users logged in at the same time.
3. No errors or warnings in the Chrome console.
4. Reached through HTTPS via `make`, not only in dev mode.
5. The README's features/modules sections say who built it.
6. The author can explain every line (the subject's AI rules apply in evaluation, where
   you may be asked to change the code live).
