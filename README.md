# Loreva

![Loreva Preview](image.png)

**Loreva — Where knowledge lives.**

Loreva is a modern knowledge-sharing and blog management platform where authors can write, publish, and preserve long-form articles, and readers can explore, bookmark, comment, and follow writers.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19, TypeScript, Vite, TanStack Query, React Hook Form, Zod, Tailwind CSS v4 |
| Backend | Laravel 12, Sanctum, PostgreSQL (SQLite for tests) |
| Auth | Bearer tokens (Laravel Sanctum) |

## Repository layout

```text
Simple-Blog-System/
├── client/          # React SPA
├── server/          # Laravel API
├── image.png        # Project preview banner
└── README.md
```

## Features

- **Public reading & discovery** — Browse published posts, categories, tags, search (`⌘K` / `/`), sort (`curated`, `newest`, `oldest`, `trending`, `title`), and switch between grid/list views without signing in
- **Article reader** — Clickable **Index of Sections** table of contents, reading progress tracker, font-size controls, text-to-speech listen mode, citation copy, bookmarks, likes, and nested comment discussions
- **Markdown Studio (`/dashboard/posts/new`)** — Write / Split / Preview / Focus modes, keyboard shortcuts (`⌘B`, `⌘I`, `⌘K`, `Tab`), live Sections Index, `localStorage` autosave, and **Image or Video Trailer** covers (direct `.mp4`/`.webm`, YouTube, Vimeo)
- **Author profiles (`/users/:id`)** — GitHub-style Profile `README.md` editor, avatar upload, bio/location/website, follow button, and account management (including password recovery & account deletion)
- **Creator & Reader workspace (`/dashboard`)** — Personal posts, drafts, bookmarks (`/dashboard/bookmarks`), and comments (`/dashboard/my-comments`)
- **Admin moderation** — Temporarily unpublish or delete published posts (other users' unpublished drafts stay private), manage reports (`/dashboard/reports`), moderate comments, manage categories/tags, restrict users, and configure site settings (`/dashboard/settings`)

## Quick start

### 1) Backend

```bash
cd server
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan storage:link
# optional: php artisan db:seed
php artisan serve
```

API: `http://127.0.0.1:8000` (routes under `/api`, Swagger docs at `/api/documentation`).

### 2) Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

App: Vite default (`http://localhost:5173`).

Point `VITE_API_URL` at the API in `client/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

## Roles

| Role | Capabilities |
|------|----------------|
| `user` | Read public content; write/publish own posts; manage profile & `README.md`; comment, reply, like, bookmark, follow, and report |
| `admin` | All `user` capabilities plus taxonomy CRUD, user restriction (`is_restricted`), report resolution, site settings, and moderation of published posts (admins cannot view or publish other users' unpublished drafts) |

Default seeded accounts (if you run `php artisan db:seed`):
- Admin: `admin@example.com` / `password`
- User: `test@example.com` / `password`

## Docs

- [client/README.md](client/README.md) — Frontend setup and scripts
- [server/README.md](server/README.md) — API setup and endpoint reference

## Environment

- `client/.env` — `VITE_*` variables (gitignored)
- `server/.env` — Laravel app and database settings (gitignored)
