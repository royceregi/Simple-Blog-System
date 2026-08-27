# Loreva

**Loreva — Where knowledge lives.**

Loreva is a modern knowledge-sharing platform where people can discover, write, publish, and preserve articles on topics they care about.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19, TypeScript, Vite, TanStack Query, Tailwind CSS |
| Backend | Laravel 12, Sanctum, PostgreSQL |
| Auth | Bearer tokens (Laravel Sanctum) |

## Repository layout

```text
Simple-Blog-System/
|-- client/          # React SPA
|-- server/          # Laravel API
|-- PRD.md           # Product requirements
|-- models.md        # Domain model notes
|-- development.md   # Development walkthrough
`-- README.md
```

## Features

- **Public reading** — Browse published posts, categories, and tags without signing in
- **Creator workspace** (`/dashboard`) — Write markdown articles, manage drafts/published posts, cover images, and tags
- **Social** — Comments and likes on post detail; counts on cards
- **Authorization** — Ownership on posts/comments/likes; admins can moderate globally
- **Admin moderation** — All-posts table, comment deletion, taxonomy CRUD, user restriction (`is_restricted`)

## Quick start

### 1) Backend

```bash
cd server
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
# optional: php artisan db:seed
php artisan serve
```

API: `http://127.0.0.1:8000` (routes under `/api`).

### 2) Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

App: Vite default (`http://localhost:5173`).

Point `VITE_API_URL` at the API, for example:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

## Roles

| Role | Capabilities |
|------|----------------|
| `user` | Read public content; write own posts; comment/like when signed in |
| `moderator` | Same as user (elevated staff reserved; post override is admin-only) |
| `admin` | Taxonomy CRUD, global post/comment moderation, restrict users |

Default seeded admin (if you run seeders): `admin@example.com` / `password`.

## Docs

- [client/README.md](client/README.md) — Frontend setup and scripts
- [server/README.md](server/README.md) — API setup and endpoint reference
- [PRD.md](PRD.md) — Product goals and scope

## Environment

- `client/.env` — `VITE_*` variables (gitignored)
- `server/.env` — Laravel app and database settings (gitignored)
