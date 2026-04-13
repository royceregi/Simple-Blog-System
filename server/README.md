# Server (Laravel API)

Backend API for Simple Blog System, built with Laravel 12.

## Requirements

- PHP 8.2+
- Composer 2+
- Node.js 20+ (for Vite assets)
- MySQL or SQLite

## Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

## Development commands

- `composer run dev` - run Laravel server, queue listener, logs, and Vite in parallel
- `php artisan serve` - backend only
- `php artisan test` - run test suite

## Environment

Update `server/.env` to match your database and app settings.

Common keys:

```env
APP_NAME="Simple Blog System"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=blog_db
DB_USERNAME=postgres
DB_PASSWORD=1230
```

## API Endpoints

All endpoints are prefixed with `/api` and use JSON for request/response.

### Categories

| Method    | Endpoint               | Description           |
| --------- | ---------------------- | --------------------- |
| GET       | `/api/categories`      | List all categories   |
| POST      | `/api/categories`      | Create a new category |
| GET       | `/api/categories/{id}` | Get category by ID    |
| PUT/PATCH | `/api/categories/{id}` | Update category       |
| DELETE    | `/api/categories/{id}` | Delete category       |

### Tags

| Method    | Endpoint         | Description      |
| --------- | ---------------- | ---------------- |
| GET       | `/api/tags`      | List all tags    |
| POST      | `/api/tags`      | Create a new tag |
| GET       | `/api/tags/{id}` | Get tag by ID    |
| PUT/PATCH | `/api/tags/{id}` | Update tag       |
| DELETE    | `/api/tags/{id}` | Delete tag       |

### Posts

| Method    | Endpoint          | Description                                                 |
| --------- | ----------------- | ----------------------------------------------------------- |
| GET       | `/api/posts`      | List all posts (with user, category, tags, comments, likes) |
| POST      | `/api/posts`      | Create a new post                                           |
| GET       | `/api/posts/{id}` | Get post by ID (with relationships)                         |
| PUT/PATCH | `/api/posts/{id}` | Update post                                                 |
| DELETE    | `/api/posts/{id}` | Delete post                                                 |

### Comments

| Method    | Endpoint             | Description                            |
| --------- | -------------------- | -------------------------------------- |
| GET       | `/api/comments`      | List all comments (with user, post)    |
| POST      | `/api/comments`      | Create a new comment                   |
| GET       | `/api/comments/{id}` | Get comment by ID (with relationships) |
| PUT/PATCH | `/api/comments/{id}` | Update comment                         |
| DELETE    | `/api/comments/{id}` | Delete comment                         |

### Likes

| Method    | Endpoint          | Description                         |
| --------- | ----------------- | ----------------------------------- |
| GET       | `/api/likes`      | List all likes (with user, post)    |
| POST      | `/api/likes`      | Create a new like                   |
| GET       | `/api/likes/{id}` | Get like by ID (with relationships) |
| PUT/PATCH | `/api/likes/{id}` | Update like (read-only)             |
| DELETE    | `/api/likes/{id}` | Delete like                         |

## Request/Response Examples

### Create a Category

```bash
POST /api/categories
Content-Type: application/json

{
  "name": "Technology"
}
```

### Create a Post

```bash
POST /api/posts
Content-Type: application/json

{
  "title": "My First Post",
  "content": "This is the content of my post",
  "status": "published",
  "user_id": 1,
  "category_id": 1
}
```

### Create a Comment

```bash
POST /api/comments
Content-Type: application/json

{
  "content": "Great post!",
  "user_id": 1,
  "post_id": 1
}
```

### Create a Like

```bash
POST /api/likes
Content-Type: application/json

{
  "user_id": 1,
  "post_id": 1
}
```

## Project references

See root documentation for feature and data modeling details:

- `../README.md`
- `../PRD.md`
- `../models.md`
- `../development.md`
