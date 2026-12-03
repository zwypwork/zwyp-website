# Zwyp — Website

Web client for Zwyp, the barter platform: have, want, swap. Shares its Firebase backend with the Flutter app (`zwyp-app`).

## Stack

- [Next.js](https://nextjs.org) (App Router, Turbopack) with TypeScript
- Tailwind CSS v4
- Firebase (Auth, Firestore, Storage) — configured in a later phase
- Deployed on Vercel

## Getting started

Requires Node.js 20+ and pnpm 9+.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Scripts

| Command      | Purpose                         |
| ------------ | ------------------------------- |
| `pnpm dev`   | Start the development server    |
| `pnpm build` | Create a production build       |
| `pnpm start` | Serve the production build      |
| `pnpm lint`  | Run ESLint                      |

## Deployment

Import the repository into Vercel. The framework preset (Next.js) and pnpm are detected automatically. Environment variables for Firebase will be documented in `.env.example` once the backend is connected.
