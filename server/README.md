# Loreva API (Laravel)

Backend API for **Loreva**, built with Laravel 12 and Sanctum.

## Requirements

- PHP 8.2+
- Composer 2+
- PostgreSQL (default in `.env.example`)

SQLite can be used for tests if the `pdo_sqlite` extension is available; PHPUnit is configured for in-memory SQLite.

## Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan migrate --seed
php artisan storage:link
php artisan optimize:clear
php artisan serve
```

API base URL: `http://127.0.0.1:8000/api`

Swagger UI (if generated): `http://127.0.0.1:8000/api/documentation`

## Development commands

| Command | Description |
|---------|-------------|
| `php artisan serve` | HTTP server |
| `composer run dev` | Server + queue + logs + Vite (Laravel defaults) |
| `php artisan test` | Feature/unit tests |
| `php artisan l5-swagger:generate` | Regenerate OpenAPI docs |

## Environment

```env
APP_NAME=Loreva
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=blog_db
DB_USERNAME=postgres
DB_PASSWORD=your_password
```

## Auth & roles

- Register / login return a Sanctum personal access token
- Mutations require `Authorization: Bearer {token}`
- Roles: `user`, `moderator`, `admin`
- `users.is_restricted` — restricted accounts cannot log in; authenticated mutations return **403**
- Ownership (`user_id`) is always taken from the token — never from the request body for posts, comments, or likes

## Public reads (no token)

| Method | Endpoint | Notes |
|--------|----------|-------|
| GET | `/api/posts` | Published posts only |
| GET | `/api/posts/{id}` | Published; drafts → 404 anonymous / 403 non-owner |
| GET | `/api/posts/{id}/comments` | Visible when the post is visible |
| GET | `/api/posts/{id}/likes` | Visible when the post is visible |
| GET | `/api/categories`, `/api/tags` | Full lists |
| GET | `/api/users/{id}` | Public profile + published posts |

Optional Sanctum: authenticated callers may use `?scope=public` on posts to force published-only.

## Creator (authenticated)

| Method | Endpoint | Notes |
|--------|----------|-------|
| GET | `/api/me/posts` | Current user's drafts + published |
| GET | `/api/posts` | Non-admins: own posts; admins: all (use `?mine=1` to self-scope) |
| POST / PATCH / DELETE | `/api/posts` | Owner or admin |
| POST / PATCH / DELETE | `/api/comments` | Create any auth user; update/delete owner or admin |
| POST / DELETE | `/api/likes` | One like per user+post; unlike own like |

Comments and likes are only allowed on **published** posts.

## Admin (`auth:sanctum` + `admin` middleware)

| Method | Endpoint | Notes |
|--------|----------|-------|
| GET | `/api/admin/posts` | All authors, all statuses |
| GET | `/api/admin/comments` | Platform comment list |
| DELETE | `/api/admin/comments/{id}` | Remove spam/abuse |
| GET | `/api/admin/users` | Moderation user list |
| PATCH | `/api/admin/users/{id}/restrict` | Body: `{ "is_restricted": true\|false }` |
| POST / PATCH / DELETE | `/api/categories`, `/api/tags` | Global taxonomy |

Non-admins receive **403** on these routes.

## Post payload highlights

```json
{
  "title": "My article",
  "content": "## Markdown body",
  "status": "draft",
  "category_id": 1,
  "tag_ids": [1, 2],
  "featured_image_url": "https://example.com/cover.jpg"
}
```

`read_time_minutes` is auto-computed from content when omitted.

## Example: create a comment

```bash
POST /api/comments
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Great post!",
  "post_id": 1
}
```

## Tests

Feature coverage includes public access, schema/tag sync, ownership, creator scoping, social engagement, and admin moderation.

```bash
php artisan test
```

If sqlite is unavailable, configure PHPUnit/`phpunit.xml` to use your PostgreSQL test database.
