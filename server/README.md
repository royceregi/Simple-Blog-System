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

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=simple_blog
DB_USERNAME=root
DB_PASSWORD=
```

## Project references

See root documentation for feature and data modeling details:

- `../README.md`
- `../PRD.md`
- `../models.md`
- `../development.md`
