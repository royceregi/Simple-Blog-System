# Simple Blog System

Simple Blog System is a full-stack blog project with:

- `client/`: React + TypeScript + Vite frontend
- `server/`: Laravel 12 API backend

## Repository docs

- [PRD.md](PRD.md): Product goals, scope, and requirements
- [models.md](models.md): Domain models and relationships
- [development.md](development.md): Implementation walkthrough
- [laravel-roadmap.md](laravel-roadmap.md): Laravel learning roadmap

## Project structure

```text
Simple-Blog-System/
|-- client/
|-- server/
|-- PRD.md
|-- models.md
|-- development.md
`-- README.md
```

## Quick start

### 1) Start the backend

```bash
cd server
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

Backend will run on `http://127.0.0.1:8000` by default.

### 2) Start the frontend

```bash
cd client
npm install
npm run dev
```

Frontend will run on Vite's default port (usually `http://localhost:5173`).

## Environment files

- `client/.env` contains frontend variables (`VITE_*`)
- `server/.env` contains Laravel app and database settings

Both files are ignored by Git.
