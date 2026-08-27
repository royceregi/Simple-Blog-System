# Loreva client

React + TypeScript + Vite frontend for **Loreva — Where knowledge lives.**

## Requirements

- Node.js 20+
- npm 10+

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Ensure the Laravel API is running and `VITE_API_URL` points at it.

## Scripts

| Command           | Description                     |
| ----------------- | ------------------------------- |
| `npm run dev`     | Start Vite development server   |
| `npm run build`   | Type-check and production build |
| `npm run preview` | Preview the production build    |
| `npm run lint`    | Run ESLint                      |

## Environment

```env
VITE_API_URL=http://127.0.0.1:8000/api
VITE_APP_NAME=Loreva
VITE_APP_TAGLINE="Loreva — Where knowledge lives."
VITE_APP_DESCRIPTION="Loreva is a modern knowledge-sharing platform where people can discover, write, publish, and preserve articles on topics they care about."
```

## App structure

| Area                 | Routes                                                                                 | Notes                                     |
| -------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------- |
| Public               | `/`, `/posts`, `/posts/:id`, archives, search                                          | No login required for published content   |
| Auth                 | `/login`, `/register`                                                                  | Guest-only; supports `?next=` return path |
| Creator workspace    | `/dashboard`, `/dashboard/posts`                                                       | Own posts via `GET /api/me/posts`         |
| Writing              | `/dashboard/posts/new`, `.../edit`                                                     | Markdown editor with live preview         |
| Admin (role `admin`) | `/dashboard/moderation/posts`, `/comments`, `/users`, `/categories`, `/tags`, `/likes` | Guarded by `AdminRoute` / `RoleRoute`     |

## Key libraries

- **TanStack Query** — Server state for posts, taxonomy, comments, likes
- **React Hook Form + Zod** — Forms and validation
- **react-markdown** + **remark-gfm** + **rehype-sanitize** — Safe markdown rendering
- **Tailwind CSS** — Loreva light/dark theme tokens in `src/index.css`

## Auth

Bearer tokens from Sanctum are stored client-side and sent on authenticated requests. Login/register land on `/dashboard`. Restricted accounts are rejected by the API on login and mutations.
