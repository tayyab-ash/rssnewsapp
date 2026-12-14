# ZenFeed frontend

React app for ZenFeed, built with Vite. It needs the [ZenFeed backend](https://github.com/tayyab-ash/rssBackend) running.

## Setup

You need Node 24.15 or later (or 22.22.2 and up in version 22).

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3001. The development server passes `/api` requests to the backend at `API_PROXY_TARGET` in `.env`.

## Scripts

- `npm run dev`: development server
- `npm run build`: production build in `dist/`
- `npm run preview`: serve the production build locally
- `npm run lint` and `npm test`: checks
