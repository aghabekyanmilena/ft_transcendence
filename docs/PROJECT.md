# SoundSpace — Project Description

> ft_transcendence (subject v21.2, see [`trancsendence.pdf`](trancsendence.pdf)), team of 4.
> This file replaces the earlier `description.txt` and `division_between_people.txt` notes.

## 1. Concept

**SoundSpace is a music streaming platform with social listening.** It works like a
streaming service: you play music, search it, save it and build playlists. On top of
that, people listen **together**:

- **Listening rooms.** A host starts a room, friends join, and everyone hears the same
  track at the same position. When the host pauses, seeks or skips, every player follows.
- **Collaborative playlists.** Several users edit the same playlist and see each other's
  changes live.

The subject lists *Music Streaming Platform* as a project idea (chapter V.4, "15+ points").
The social features are what make it more than a basic streaming clone, and they cover
modules we need anyway.

**Catalog decision:** users **upload their own music** (SoundCloud-style), so file upload,
validation and storage are core features. We use only music we own or that is licensed
for this use. Nothing is copied from a commercial service.

### Core features

| Feature | Description |
|---|---|
| Music player | Play, pause, seek, next/previous, shuffle, repeat, volume |
| Upload | Upload tracks and cover art, with validation and a progress bar |
| Search | Tracks, artists, albums, playlists, with filters, sorting and pagination |
| Library and favorites | Like songs, keep a personal collection |
| Playlists | Create, edit, delete and share; collaborative editing in real time |
| Profiles | Avatar (with a default), bio, listening history, online status |
| Friends and chat | Add/remove friends, private messages |
| Listening rooms | Synced playback, room chat, shared queue, host controls, vote to skip, invites, public and private rooms |
| Statistics | Interactive dashboard of listening activity with filters and export |

**MVP order:** first accounts, upload/streaming, playlists and search (the app works as a
music player), then the social and real-time features.

## 2. Languages, frameworks and tools

| Layer | Technology | Why |
|---|---|---|
| Language | **TypeScript** everywhere | One language and shared types across frontend and backend |
| Frontend | **React** + **Vite** | Counts as a framework for the subject; large ecosystem |
| Styling | **Tailwind CSS** | Mandatory CSS solution; fast to build a responsive UI |
| Backend | **Node.js** + **Fastify** | Backend framework; fast, schema-based validation, WebSocket plugin |
| Database | **PostgreSQL** | Relational data with clear relations (users ↔ songs ↔ playlists ↔ rooms) |
| ORM | **Prisma** | One shared schema, migrations, typed queries (Minor module) |
| Real-time | **WebSockets** (`@fastify/websocket`) | Listening rooms, chat, collaborative playlists, live statistics |
| Audio | **HTML5 Audio API** + HTTP Range requests | Streaming with seeking, without downloading the whole file |
| Storage | Docker volume (local files) | Audio, covers and avatars |
| Reverse proxy | **Nginx** | Single HTTPS entry point (TLS), serves the frontend, proxies `/api` and `/ws` |
| Deployment | **Docker Compose** + **Makefile** | One command: `make` |

## 3. Modules (target 14 points)

Major = 2 pts, Minor = 1 pt, 14 required. A module counts **only if every requirement
listed in the subject is met and demonstrated**; incomplete modules are worth 0.

| # | Module (subject chapter) | Type | Pts | How SoundSpace meets it | Owner |
|---|---|---|---|---|---|
| 1 | Frontend + backend frameworks (IV.1) | Major | 2 | React + Fastify | Arina |
| 2 | Real-time features with WebSockets (IV.1) | Major | 2 | Listening rooms: real-time updates across clients, graceful connect/disconnect, efficient broadcasting | Milena |
| 3 | User interaction (IV.1) | Major | 2 | Private chat + profile pages + friends (add/remove, list) | Anush |
| 4 | Standard user management (IV.3) | Major | 2 | Edit profile, avatar upload with default, friends' online status, profile page | Anush |
| 5 | Advanced analytics dashboard (IV.8) | Major | 2 | Interactive charts, **real-time updates**, **CSV/PDF export**, **date ranges and filters** | Milena (+ everyone for the data) |
| 6 | Advanced search (IV.1) | Minor | 1 | Filters (genre…), sorting (title, artist, date), pagination | Arina |
| 7 | File upload and management (IV.1) | Minor | 1 | Audio + images, client- and server-side validation, access control, preview, progress, delete | Ani |
| 8 | ORM (IV.1) | Minor | 1 | Prisma with PostgreSQL | Arina |
| 9 | Real-time collaborative features (IV.1) | Minor | 1 | Collaborative playlists (separate from the rooms, demo both) | Milena |
| | **Total** | | **14** | | |

**Risks and backups.** The subject recommends going above 14 points.

- Modules 3 and 4 overlap (profiles, friends). Ask the evaluators early whether they
  accept both. If not, replace module 4 with a **Public API** (Major, IV.1): API key,
  rate limiting, documentation, at least 5 endpoints with GET/POST/PUT/DELETE.
- Candidate extra modules, once the 14 points work:
  - **OAuth 2.0**, Google or 42 (Minor)
  - **Custom design system**, 10+ components (Minor)
  - **Multiple languages**: EN/HY/RU, everything translatable, with a switcher (Minor)
  - **ML recommendation system** (Major). Genre matching is not enough: it must use
    real collaborative or content-based filtering that improves over time.
- Bonus: at most 5 extra points, and only once the 14 mandatory points are validated.

## 4. Team and responsibilities

Each person owns a **vertical slice** (backend + frontend) of **one shared** application:
one frontend, one backend, one database. Nobody builds a separate app.

| Person | Area | Builds |
|---|---|---|
| **Anush** | Authentication & users | Register/login, password hashing, sessions, profile CRUD, avatar upload, friends, online status, permissions, private chat · pages: register, login, profile, edit profile, friends, settings |
| **Ani** | Music management & streaming | Song/artist/album/genre data, audio and cover upload with format/size validation, storage, streaming endpoint with HTTP Range, delete · pages: upload (with progress), library, song details, album details |
| **Arina** | Frontend, player & playlists | App shell (dashboard, sidebar), music player (play/pause, next/prev, volume, seek, shuffle/repeat), search UI + API, playlist CRUD, favorites, responsive design |
| **Milena** | Real-time & infrastructure | WebSocket server, listening rooms (public/private, sync, host permissions, queue, vote skip, invites, room chat), collaborative playlists, analytics dashboard, Docker/Nginx/HTTPS/env |

### Required team roles (subject II.1.1)

| Role | Owner |
|---|---|
| Product Owner | Anush |
| Project Manager / Scrum Master | Arina |
| Technical Lead / Architect | Milena |
| Developers | All four |

The mandatory part (HTTPS, Docker, validation, Privacy Policy/Terms of Service, multi-user
support) belongs to everyone. Do not leave it to one person.

## 5. Database ownership

One shared Prisma schema: `backend/prisma/schema.prisma`. Agree on it before writing
endpoints.

| Owner | Tables |
|---|---|
| Anush | `users`, `sessions`, `friendships`, `messages`* |
| Ani | `songs`, `artists`, `albums`, `genres` |
| Arina | `playlists`, `playlist_songs`, `favorites` |
| Milena | `listening_rooms`, `room_members`, `room_queue`, `room_messages` |
| shared | `listening_events`* (who played what and when, feeds statistics and history) |

\* Not in the original split. Added because private chat (module 3) and the analytics
dashboard (module 5) need them. Confirm at the schema meeting.

Relations that cross owners: songs → artists, playlists → users, favorites ↔ users and
songs, room_members ↔ users and rooms, playlist_songs ↔ songs.

## 6. Mandatory requirements checklist (failing any one gets the project rejected)

- [ ] Web app with a frontend, a backend and a database
- [ ] `make` starts everything with a single command (Docker)
- [ ] Works in the latest stable Google Chrome, **no errors or warnings in the console**
- [ ] **Privacy Policy** and **Terms of Service** pages with real content, linked in the footer
- [ ] Several users at the same time, with no race conditions or data corruption
- [ ] Responsive and accessible frontend; CSS framework (Tailwind)
- [ ] Secrets in a git-ignored `.env`; `.env.example` committed
- [ ] Clear DB schema with well-defined relations
- [ ] Email + password sign-up and login; passwords hashed and salted
- [ ] All forms and inputs validated on **both** frontend and backend
- [ ] HTTPS for every connection to the backend (WSS for sockets)
- [ ] Meaningful commits from **every** team member
- [ ] README.md with every required section (see the root README)
