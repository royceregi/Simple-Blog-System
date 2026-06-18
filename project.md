# Simple Blog System — Project Details

A full-stack blog application with a React SPA frontend and a Laravel JSON API backend. Users can register, authenticate, browse posts, and manage blog content through a dedicated admin dashboard.

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Repository Structure](#repository-structure)
5. [Backend (Laravel API)](#backend-laravel-api)
6. [Frontend (React SPA)](#frontend-react-spa)
7. [Database Schema](#database-schema)
8. [API Reference](#api-reference)
9. [Authentication & Authorization](#authentication--authorization)
10. [Features](#features)
11. [Setup & Development](#setup--development)
12. [Environment Variables](#environment-variables)
13. [Testing](#testing)
14. [Known Gaps & Limitations](#known-gaps--limitations)

---

## Overview

| Item | Detail |
|------|--------|
| **Project name** | Simple Blog System |
| **Type** | Full-stack monorepo |
| **Frontend** | `client/` — React 19 + TypeScript + Vite |
| **Backend** | `server/` — Laravel 12 REST API |
| **Database** | PostgreSQL (configured in `.env.example`) |
| **Auth** | Laravel Sanctum bearer tokens |
| **API docs** | Swagger UI at `/api/documentation` |

The app serves two experiences:

- **Public reader site** — home feed, post listing, post detail, category/tag archives, search
- **Admin dashboard** — CRUD for posts, categories, tags, comments, and likes

---

## Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                     Browser (React SPA)                     │
│  client/  —  Vite dev server (default :5173)                │
│                                                             │
│  React Router  │  TanStack Query  │  Auth/Theme Context     │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTP (JSON)
                           │  Authorization: Bearer <token>
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   Laravel API (server/)                     │
│  php artisan serve  —  default :8000                        │
│                                                             │
│  Sanctum  │  Controllers  │  Policies  │  Eloquent Models   │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
                    PostgreSQL (blog_db)
```

**Data flow**

1. User logs in via the React app → `POST /api/auth/login` → receives a Sanctum token.
2. Token is stored in `localStorage` and attached to every API request.
3. React Query caches server responses and invalidates caches after mutations.
4. Route guards on the frontend protect admin pages; the API protects all resource routes with `auth:sanctum`.

---

## Tech Stack

### Backend

| Technology | Version |
|------------|---------|
| PHP | ^8.2 |
| Laravel Framework | ^12.0 |
| Laravel Sanctum | ^4.3 |
| L5-Swagger (OpenAPI) | ^11.0 |
| PHPUnit | ^11.5 |
| PostgreSQL | via `pgsql` driver |

**Dev tooling:** Faker, Laravel Pint, Sail, Pail, Mockery, Collision

### Frontend

| Technology | Version |
|------------|---------|
| React | ^19.2.4 |
| TypeScript | ~6.0.2 |
| Vite | ^8.0.4 |
| React Router | ^7.14.0 |
| TanStack React Query | ^5.99.0 |
| React Hook Form | ^7.72.1 |
| Zod | ^4.3.6 |
| Tailwind CSS | ^4.2.2 |
| shadcn/ui (new-york style) | Radix Slot, CVA, Lucide icons |

---

## Repository Structure

```text
Simple-Blog-System/
├── client/                         # React frontend
│   ├── src/
│   │   ├── components/             # UI + custom components
│   │   ├── context/                # Auth & theme providers
│   │   ├── hooks/                  # React Query + auth/theme hooks
│   │   ├── layouts/                # Public & dashboard layouts
│   │   ├── lib/                    # Utils, env, storage helpers
│   │   ├── pages/                  # Route-level page components
│   │   ├── routes/                 # Router + route guards
│   │   ├── services/               # HTTP, auth-api, blog-api
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css               # Design tokens & Tailwind
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── package.json
│
├── server/                         # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/       # Auth + 5 resource controllers
│   │   ├── Models/                 # User, Post, Category, Tag, Comment, Like
│   │   ├── Policies/               # AuthenticatedAdminPolicy
│   │   ├── Providers/
│   │   └── Swagger/                # OpenAPI metadata
│   ├── database/
│   │   ├── migrations/
│   │   ├── seeders/
│   │   └── factories/              # UserFactory
│   ├── routes/
│   │   ├── api.php                 # All JSON API routes
│   │   └── web.php                 # Welcome page only
│   ├── config/
│   ├── storage/api-docs/           # Generated Swagger JSON
│   └── composer.json
│
├── README.md
└── project.md                      # This file
```

---

## Backend (Laravel API)

### Controllers

| Controller | Resource | Notes |
|------------|----------|-------|
| `AuthController` | Auth | Register, login, logout |
| `PostController` | Posts | Eager-loads user, category, tags, comments, likes |
| `CategoryController` | Categories | Standard CRUD |
| `TagController` | Tags | Standard CRUD |
| `CommentController` | Comments | Eager-loads user, post |
| `LikeController` | Likes | Eager-loads user, post |

All resource controllers call `Gate::authorize(...)` on every action via `AuthenticatedAdminPolicy`.

### Models & Relationships

```text
User ──< Post >── Category
  │       │
  │       ├──< Comment
  │       ├──< Like
  │       └──> Tag  (post_tag pivot)
```

#### User

| Field | Type | Notes |
|-------|------|-------|
| `id` | bigint | Primary key |
| `name` | string | |
| `email` | string | Unique |
| `password` | string | Hashed |
| `role` | string | Default `user`; also `admin`, `moderator` |
| `email_verified_at` | timestamp | Nullable |
| `timestamps` | | |

**Methods:** `isAdmin()`, `isModerator()`  
**Traits:** `HasApiTokens`, `HasFactory`, `Notifiable`

#### Post

| Field | Type | Notes |
|-------|------|-------|
| `id` | bigint | |
| `title` | string | Max 255 |
| `content` | text | |
| `status` | string | `draft` or `published` (default: `draft`) |
| `user_id` | FK → users | Cascade delete |
| `category_id` | FK → categories | Cascade delete |
| `timestamps` | | |

#### Category

| Field | Type |
|-------|------|
| `id` | bigint |
| `name` | string |
| `timestamps` | |

#### Tag

| Field | Type |
|-------|------|
| `id` | bigint |
| `name` | string |
| `timestamps` | |

#### Comment

| Field | Type |
|-------|------|
| `id` | bigint |
| `content` | text |
| `user_id` | FK → users |
| `post_id` | FK → posts |
| `timestamps` | |

#### Like

| Field | Type | Notes |
|-------|------|-------|
| `id` | bigint | |
| `user_id` | FK → users | Unique with `post_id` |
| `post_id` | FK → posts | |
| `timestamps` | | |

### Seeders

Running `php artisan db:seed` creates:

| User | Email | Password | Role |
|------|-------|----------|------|
| Test User | `test@example.com` | `password` | `user` |
| Admin | `admin@example.com` | `password` | `admin` |

### Swagger / OpenAPI

- **UI:** `GET /api/documentation`
- Annotations on controllers + `app/Swagger/OpenApi.php`
- Generated spec: `storage/api-docs/api-docs.json`

---

## Frontend (React SPA)

### Provider Tree

```text
QueryClientProvider
  └── ThemeProvider
        └── AuthProvider
              └── App (RouterProvider)
```

### Routing

#### Public routes (`PublicLayout`)

| Route | Page | Guard |
|-------|------|-------|
| `/` | Login | `GuestRoute` |
| `/register` | Register | `GuestRoute` |
| `/home` | Home feed | — |
| `/posts` | Blog index | — |
| `/posts/:postId` | Post detail | — |
| `/categories/:categoryId` | Category archive | — |
| `/tags/:tagId` | Tag archive | — |
| `/search` | Search results | — |

#### Admin routes (`ProtectedRoute` → `DashboardLayout`)

| Route | Page |
|-------|------|
| `/admin` | Dashboard |
| `/admin/posts` | Post list |
| `/admin/posts/new` | Create post |
| `/admin/posts/:postId/edit` | Edit post |
| `/admin/categories` (+ `/new`, `/:id/edit`) | Category CRUD |
| `/admin/tags` (+ `/new`, `/:id/edit`) | Tag CRUD |
| `/admin/comments` (+ `/new`, `/:id/edit`) | Comment CRUD |
| `/admin/likes` (+ `/new`, `/:id/edit`) | Like CRUD |

#### Catch-all

| Route | Page |
|-------|------|
| `*` | Not found |

**Route guards**

- `GuestRoute` — authenticated users redirect to `/posts`
- `ProtectedRoute` — unauthenticated users redirect to `/`

### State Management

| Layer | Tool | Purpose |
|-------|------|---------|
| Server state | TanStack Query | Posts, categories, tags, comments, likes |
| Auth state | React Context | User session, login/register/logout |
| Theme state | React Context | Light / dark / system preference |
| Form state | React Hook Form + Zod | Login, register, admin forms |
| Local UI state | `useState` | Search filters, pagination, modals |

**React Query defaults:** 60s stale time, no refetch on window focus, queries retry once.

### Services Layer

| File | Role |
|------|------|
| `services/http.ts` | Fetch wrapper, Bearer token injection, `ApiError` handling |
| `services/auth-api.ts` | Login, register, logout |
| `services/blog-api.ts` | Full REST client for all blog resources + DTO mapping |

### UI & Styling

- **Component library:** shadcn/ui (Button, Badge, Card, Input, Textarea, Skeleton)
- **Styling:** Tailwind CSS v4 with CSS variable design tokens
- **Fonts:** DM Sans (body), Fraunces (headings)
- **Dark mode:** Class-based (`.dark` on `<html>`), persisted in `localStorage` (`sbs_theme`)
- **Theme palette (dark):** Navy base (`#0A1020`) with blue accents (`#4F8CFF`)

### Key Hooks

| Hook | File |
|------|------|
| `useAuth` | `hooks/use-auth.ts` |
| `useTheme` | `hooks/use-theme.ts` |
| `useBlogFeed`, `usePosts`, `usePost`, etc. | `hooks/use-blog-queries.ts` |
| Post CRUD mutations | `hooks/use-blog-mutations.ts` |
| Admin resource queries/mutations | `hooks/use-admin-resource-queries.ts`, `use-admin-resource-mutations.ts` |

---

## Database Schema

### Tables

| Table | Purpose |
|-------|---------|
| `users` | Accounts with role field |
| `categories` | Post categories |
| `tags` | Post tags |
| `posts` | Blog posts (draft/published) |
| `post_tag` | Many-to-many pivot (posts ↔ tags) |
| `comments` | Post comments |
| `likes` | Post likes (unique per user+post) |
| `personal_access_tokens` | Sanctum API tokens |
| `sessions`, `cache`, `jobs`, etc. | Laravel framework tables |
| `admin` | Legacy/unused table (id + timestamps only) |

### Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ posts : writes
    users ||--o{ comments : writes
    users ||--o{ likes : gives
    categories ||--o{ posts : contains
    posts ||--o{ comments : has
    posts ||--o{ likes : receives
    posts }o--o{ tags : tagged_with
```

---

## API Reference

Base URL: `http://127.0.0.1:8000/api`  
Health check: `GET /up`

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register → `{ user, token }` (201) |
| POST | `/auth/login` | Login → `{ user, token }` |

### Protected Endpoints (`Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/logout` | Revoke current token |
| GET/POST | `/categories`, `/categories/{id}` | Category CRUD |
| GET/POST | `/tags`, `/tags/{id}` | Tag CRUD |
| GET/POST | `/posts`, `/posts/{id}` | Post CRUD |
| GET/POST | `/comments`, `/comments/{id}` | Comment CRUD |
| GET/POST | `/likes`, `/likes/{id}` | Like CRUD |

Each `apiResource` also supports **PUT/PATCH** (update) and **DELETE** (destroy).

### Example Requests

**Register**

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Create a post**

```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My First Post",
  "content": "Post body text here.",
  "status": "published",
  "user_id": 1,
  "category_id": 1
}
```

**Create a comment**

```http
POST /api/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Great post!",
  "user_id": 1,
  "post_id": 1
}
```

---

## Authentication & Authorization

### Backend

- **Package:** Laravel Sanctum
- **Token type:** Bearer personal access token (named `api-token`)
- **Expiration:** None configured (tokens do not expire by default)
- **Registration:** New users receive `role: user`

### Frontend

| Storage key | Content |
|-------------|---------|
| `sbs_auth_token` | Sanctum bearer token |
| `sbs_auth_user` | Serialized user object |
| `sbs_theme` | `light`, `dark`, or `system` |

**Auth flow**

1. Login/register → store token + user in `localStorage`
2. `http.ts` attaches `Authorization: Bearer` header on every request
3. Logout → call API, then clear storage (clears even if API fails)
4. No token refresh or server-side session revalidation on page load

### Authorization Policy

`AuthenticatedAdminPolicy` is registered for all five resources (Category, Tag, Post, Comment, Like). Despite the name, **every policy method returns `true`** — any authenticated user can perform all CRUD operations. Role helpers (`isAdmin()`, `isModerator()`) exist on the User model but are not enforced in policies.

---

## Features

### Public Site

| Feature | Status | Notes |
|---------|--------|-------|
| User registration & login | ✅ | Zod-validated forms |
| Home feed | ✅ | Featured posts + categories/tags sidebar |
| Post listing | ✅ | Client-side search, filter, pagination |
| Post detail | ✅ | Shows author, category, comments, likes |
| Category archive | ✅ | Filters posts by category |
| Tag archive | ✅ | Filters posts by tag |
| Search page | ✅ | Client-side search over fetched posts |
| Light/dark/system theme | ✅ | Persisted, no flash on load |
| Responsive layout | ✅ | Mobile nav on public pages |

### Admin Dashboard

| Feature | Status | Notes |
|---------|--------|-------|
| Dashboard overview | ✅ | Post/category/tag/comment counts |
| Post management | ✅ | Create, edit, delete, draft/published status |
| Category CRUD | ✅ | Generic admin resource pages |
| Tag CRUD | ✅ | |
| Comment CRUD | ✅ | |
| Like CRUD | ✅ | |
| Searchable tables | ✅ | Client-side filtering |
| Responsive sidebar | ✅ | Slide-out on mobile |

### Partial / UI-only

| Feature | Status | Notes |
|---------|--------|-------|
| Post detail comment form | ⚠️ UI only | Not wired to create mutation |
| Tag assignment on posts | ⚠️ Backend gap | Pivot exists but API doesn't sync tags |
| Role-based admin access | ⚠️ Not enforced | All authenticated users have full CRUD |
| Public unauthenticated API | ❌ | All blog endpoints require auth |

---

## Setup & Development

### Prerequisites

- PHP 8.2+, Composer 2+
- Node.js 20+, npm 10+
- PostgreSQL (or adjust `DB_CONNECTION` in `.env`)

### Backend

```bash
cd server
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed    # optional: creates test + admin users
php artisan serve      # http://127.0.0.1:8000
```

**All-in-one dev (server + queue + logs + Vite):**

```bash
cd server
composer run dev
```

### Frontend

```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

Create `client/.env` if needed:

```env
VITE_API_URL=http://127.0.0.1:8000/api
VITE_APP_NAME="Simple Blog System"
```

### Default Login Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `password` |
| User | `test@example.com` | `password` |

---

## Environment Variables

### Server (`server/.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `APP_NAME` | Laravel | Application name |
| `APP_URL` | http://localhost | Base URL |
| `DB_CONNECTION` | pgsql | Database driver |
| `DB_HOST` | 127.0.0.1 | Database host |
| `DB_PORT` | 5432 | Database port |
| `DB_DATABASE` | blog_db | Database name |
| `DB_USERNAME` | postgres | Database user |
| `DB_PASSWORD` | 1230 | Database password |
| `SESSION_DRIVER` | database | Session storage |
| `QUEUE_CONNECTION` | database | Queue driver |
| `CACHE_STORE` | database | Cache driver |

### Client (`client/.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_API_URL` | `http://127.0.0.1:8000/api` | Laravel API base URL |
| `VITE_APP_NAME` | Simple Blog System | Display name in UI |

Both `.env` files are gitignored.

---

## Testing

### Backend

```bash
cd server
php artisan test
# or
composer test
```

PHPUnit uses in-memory SQLite for tests. Current coverage is minimal (Laravel scaffold only):

- `tests/Feature/ExampleTest.php` — `GET /` returns 200
- `tests/Unit/ExampleTest.php` — placeholder assertion

No API, auth, or model tests exist yet.

### Frontend

```bash
cd client
npm run lint
npm run build    # includes tsc type-check
```

No frontend test suite configured.

---

## Known Gaps & Limitations

1. **All blog API routes require authentication** — there are no public read endpoints for published posts; the frontend must be logged in to fetch content.

2. **Role-based access not enforced** — `AuthenticatedAdminPolicy` allows any authenticated user to perform all CRUD. Admin UI is only gated on the frontend by login status, not role.

3. **Tag pivot not wired in PostController** — the `post_tag` table and `tags()` relationship exist, but the API cannot attach/sync tags when creating or updating posts.

4. **Unused `admin` table** — migrated but has no model, routes, or seeder usage.

5. **Comment form on post detail is presentational** — UI exists but does not call the create comment mutation.

6. **No token refresh** — Sanctum tokens have no expiration, but there is no refresh mechanism if tokens are revoked server-side.

7. **Limited factories/seeders** — only `UserFactory` exists; no sample posts, categories, or tags are seeded.

8. **Minimal test coverage** — no feature tests for API endpoints or frontend tests.

9. **Documentation mismatch** — server README mentions MySQL/SQLite; `.env.example` uses PostgreSQL.

---

## Quick Reference

| Service | URL |
|---------|-----|
| Frontend (dev) | http://localhost:5173 |
| Backend API | http://127.0.0.1:8000/api |
| Swagger UI | http://127.0.0.1:8000/api/documentation |
| Laravel welcome | http://127.0.0.1:8000 |
