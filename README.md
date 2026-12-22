*This project has been created as part of the 42 curriculum by &lt;login-anush&gt;, &lt;login-ani&gt;, &lt;login-arina&gt;, &lt;login-milena&gt;.*

<!-- TODO: replace the placeholders above with the four 42 intra logins. The subject requires this exact first line. -->

# SoundSpace

## Description

**SoundSpace** is a music streaming web app with social listening, built for
ft_transcendence. Users upload and stream music, search the catalog, build playlists and
follow friends. They can also **listen together**: in a listening room, everyone hears
the same track at the same moment, and the host's play, pause, seek and skip reach every
member in real time. Playlists can be edited together live.

Key features:

- Music player (play/pause, seek, next/previous, shuffle, repeat, volume) with HTTP Range streaming
- Music and cover upload with validation and upload progress
- Search with filters, sorting and pagination
- Playlists, favorites, and collaborative playlists edited in real time
- User accounts, profiles, avatars, friends, online status and private chat
- Listening rooms: synced playback, room chat, shared queue, host controls, vote to skip
- Listening statistics dashboard with live updates, filters and export

Full description: [docs/PROJECT.md](docs/PROJECT.md) · system and development flow:
[docs/PIPELINE.md](docs/PIPELINE.md) · subject: [docs/trancsendence.pdf](docs/trancsendence.pdf)

## Instructions

### Prerequisites

- Docker with the Compose v2 plugin (`docker compose`). With the old standalone
  binary, run `make DOCKER_COMPOSE=docker-compose`.
- GNU Make
- For local development without Docker: Node.js 22 and npm

### Run

```bash
git clone <repo-url> && cd ft_transcendence
make            # creates .env from .env.example if missing, builds and starts everything
```

Open **https://localhost:8443** and accept the self-signed certificate.
Change `HTTPS_PORT` in `.env` to use another port.

| Command | Effect |
|---|---|
| `make` / `make up` | Build and start all containers |
| `make down` | Stop and remove containers |
| `make logs` | Follow the logs |
| `make re` | Restart (down + up) |
| `make clean` | Remove containers and images, keep data |
| `make fclean` | Also delete volumes: **database, uploads and certificates** |
| `make help` | All targets |

### Environment

Copy `.env.example` to `.env` (`make` does this for you) and change the secrets.
`.env` is git-ignored.

### Local development (hot reload)

```bash
make install        # npm install in backend/ and frontend/
make dev-db         # postgres only, on 127.0.0.1:5432
make migrate name=init
make dev-backend    # Fastify on http://localhost:3000
make dev-frontend   # Vite on http://localhost:5173, proxies /api and /ws to the backend
```

## Team Information

| Member | Role(s) | Responsibilities |
|---|---|---|
| Anush | Product Owner, Developer | Product vision and backlog; authentication, user management, friends, chat |
| Ani | Developer | Music catalog, uploads, storage, audio streaming |
| Arina | Project Manager, Developer | Planning and meetings; app UI, music player, search, playlists |
| Milena | Technical Lead, Developer | Architecture and reviews; WebSockets, listening rooms, collaborative playlists, analytics, Docker/Nginx |

## Project Management

<!-- TODO: fill in as the team decides -->
- Work organization: vertical feature slices per member, weekly sync meetings, PR reviews (see [docs/PIPELINE.md](docs/PIPELINE.md)).
- Tools: _TBD (e.g., GitHub Issues/Projects)_
- Communication: _TBD (e.g., Discord, Slack)_

## Technical Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, HTML5 Audio API |
| Backend | Node.js, Fastify, TypeScript, WebSockets |
| Database | PostgreSQL with the Prisma ORM |
| Infrastructure | Nginx (HTTPS reverse proxy), Docker Compose, Make |

Why these choices: TypeScript on both sides gives one language and shared types. React and
Fastify are frameworks in the subject's sense and pair well with WebSockets. PostgreSQL
fits the relational data (users, songs, playlists, rooms and how they link). Prisma keeps
one shared, migrated schema for a team of four. Nginx gives a single HTTPS/WSS entry point.

## Database Schema

<!-- TODO: add the diagram once the schema is agreed (backend/prisma/schema.prisma) -->
Planned tables: users, sessions, friendships, messages · songs, artists, albums, genres ·
playlists, playlist_songs, favorites · listening_rooms, room_members, room_queue,
room_messages · listening_events. Ownership and relations: [docs/PROJECT.md §5](docs/PROJECT.md#5-database-ownership).

## Features List

<!-- TODO: fill in as features are completed: feature, description, who worked on it -->
| Feature | Description | Member(s) |
|---|---|---|
| | | |

## Modules

Target: **14 points** (5 Major × 2 + 4 Minor × 1). Justification, implementation plan and
backups: [docs/PROJECT.md §3](docs/PROJECT.md#3-modules-target-14-points).

| Module | Type | Points | Member(s) |
|---|---|---|---|
| Frontend + backend frameworks (React + Fastify) | Major | 2 | Arina |
| Real-time features (WebSockets) | Major | 2 | Milena |
| User interaction (chat, profiles, friends) | Major | 2 | Anush |
| Standard user management and authentication | Major | 2 | Anush |
| Advanced analytics dashboard | Major | 2 | Milena |
| Advanced search | Minor | 1 | Arina |
| File upload and management | Minor | 1 | Ani |
| ORM (Prisma) | Minor | 1 | Arina |
| Real-time collaborative features (collaborative playlists) | Minor | 1 | Milena |
| **Total** | | **14** | |

## Individual Contributions

<!-- TODO: each member describes what they built and the challenges they faced -->
- **Anush:**
- **Ani:**
- **Arina:**
- **Milena:**

## Resources

- [ft_transcendence subject v21.2](docs/trancsendence.pdf)
- [React](https://react.dev) · [Vite](https://vite.dev) · [Tailwind CSS](https://tailwindcss.com/docs)
- [Fastify](https://fastify.dev/docs/latest/) · [Prisma](https://www.prisma.io/docs) · [PostgreSQL](https://www.postgresql.org/docs/)
- [MDN: HTTP range requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Range_requests) · [MDN: WebSockets API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
- [Nginx docs](https://nginx.org/en/docs/) · [Docker Compose](https://docs.docker.com/compose/)

### Use of AI

<!-- TODO: keep this honest and up to date; the subject requires it -->
- AI assistants helped brainstorm the project idea and module selection, and split the
  work between team members.
- AI generated the first repository scaffold (Makefile, Docker Compose, nginx config,
  minimal frontend/backend) and the planning documents in `docs/`. The team reviewed
  all of it.
