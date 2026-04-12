# Client (React + Vite)

Frontend for Simple Blog System.

## Requirements

- Node.js 20+
- npm 10+

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

If `.env.example` is not present yet, use `.env` directly.

## Scripts

- `npm run dev` - start development server
- `npm run build` - type-check and build production assets
- `npm run preview` - preview production build
- `npm run lint` - run ESLint

## Environment variables

Use `VITE_` prefix for all frontend variables.

Example:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```
