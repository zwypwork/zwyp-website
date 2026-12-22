# Zwyp — Website

Web client for Zwyp, the barter platform: have, want, swap. Shares its Firebase backend with the Flutter app (`zwyp-app`).

## Stack

- [Next.js](https://nextjs.org) (App Router, Turbopack) with TypeScript
- Tailwind CSS v4
- Firebase (Auth, Firestore) on the free Spark plan
- Cloudinary for member photos
- Deployed on Vercel

## Getting started

Requires Node.js 20+ and pnpm 9+.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Configuration

Copy `.env.example` to `.env.local` and fill in the Firebase web config and the Cloudinary values:

| Variable | Where to find it |
| -------- | ---------------- |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase console → Project settings → Your apps → Web app |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary console → Dashboard |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary → Settings → Upload → an **Unsigned** preset (jpg, png, webp; 5 MB) |

Add the same variables in Vercel (Project → Settings → Environment Variables).

### Sign-in

Members sign up with email and password or with Google. Email sign-ups get a verification email. In the Firebase console, enable **Email/Password** and **Google** under Authentication → Sign-in method, and add the site's domain under Authentication → Settings → **Authorized domains**. Anonymous sessions are refused by the Firestore rules.

## What works

The version 1 flow from the client's "Zwyp Full Working Flow":

- List an item with photos, category, condition and location, for swap, sale or both. Edit, pause or delete it.
- Home feed of nearby listings: search, Swap/Buy filter, distance, category, nearest or newest.
- Swap: offer one of your items. The owner accepts, declines or counters. Offers expire after 48 hours.
- Buy: request at the listed price, pay at the meet-up. Delivery and in-app payment show as "coming later".
- Chat once a deal is accepted. Either side can cancel, which puts the items back on the feed.
- Both sides mark the deal done, the items become swapped or sold, and each rates the other 1–5.
- Alerts, report and block, a 7-day "raise an issue" nudge, and an admin reports queue at `/admin`.

There is no server code. Every step is a batch of client writes that `firebase/firestore.rules` checks, so the site runs on the free Spark plan. Push notifications and phone OTP are not built yet.

## Firebase project

`.env.local` decides which Firebase project the site uses. `firebase/.firebaserc` has two aliases:

| Alias | Project | Use |
| --- | --- | --- |
| `default` | `zwyp-4b2cb` | Live now |
| `client` | `zwyp-d05d5` | The client's own project, once it is restored |

To move to the client's project:

1. In its Firebase console: enable **Email/Password** and **Google** under Authentication → Sign-in method, and add the site's domain under Authentication → Settings → **Authorized domains**.
2. Replace the six `NEXT_PUBLIC_FIREBASE_*` values in `.env.local` and in Vercel with its web app config, then redeploy.
3. Deploy rules and indexes from the `firebase` folder:

   ```bash
   firebase use client
   firebase deploy --only firestore
   ```

4. Members and listings don't move between projects by themselves; the new project starts empty.

Cloudinary stays the same for both.

### Making an admin

Sign in on the site, copy your uid from Firebase console → Authentication, then create a document `admins/{uid}` in Firestore (any field). The profile page then shows a **Reports** link.

## Scripts

| Command      | Purpose                         |
| ------------ | ------------------------------- |
| `pnpm dev`   | Start the development server    |
| `pnpm build` | Create a production build       |
| `pnpm start` | Serve the production build      |
| `pnpm lint`  | Run ESLint                      |

## Deployment

Import the repository into Vercel. The framework preset (Next.js) and pnpm are detected automatically. Add the environment variables listed under **Configuration**.

Phone notifications need two more, for the server only: `FIREBASE_SERVICE_ACCOUNT` (the Firebase service account key file) and `CRON_SECRET` (any long random text, for the daily reminders in `vercel.json`). See `.env.example`; how it works is in `firebase/SCHEMA.md`.
