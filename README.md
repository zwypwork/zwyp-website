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

- List an item with photos, category, condition and location, to swap, give away or either. Edit, pause or delete it.
- Home feed of nearby listings: search, Swap/Give away filter, distance, category, nearest or newest.
- Respond: say why it should go to you, and offer an item (needed for a swap, optional for "either", not taken for a give-away). Responses close after 48 hours.
- The owner sees every response at `/listings/{id}/responses` and picks one person. The others are told. For swaps they can ask for a different item.
- Chat once someone is picked. Either side can cancel, which puts the items back on the feed.
- Both sides confirm, the items become swapped or given away, and each rates the other 1–5.
- Alerts, report and block, a 7-day "raise an issue" nudge, and an admin reports queue at `/admin`.

The user flow document adds:

- **Browse** tabs: All, Nearby, Trending and New. Items can be saved, and owners see views, responses and saves for each item.
- **Zwyp Coins**: both people get a scratch card when a swap is confirmed. Coins wait a day, then feature a listing or take money off in the Shop. Give-aways earn nothing.
- **Shop**: approved brands add products, shoppers pay by UPI (Razorpay), the brand packs, sends and delivers. Reviews and chat with the brand.
- **Community**: share something you bought, with likes and comments.

Coins, the Shop and Community are written only by the server (`src/lib/server`, `src/app/api`), never from the browser. Prizes, limits, coin value and commission are set in the admin panel (`zwyp-admin`, under Coins and settings).

Every step of a deal is a batch of client writes that `firebase/firestore.rules` checks, so rule changes must go live together with the site. They need the indexes in `firebase/firestore.indexes.json` too.

Members used to be able to sell to each other. Items listed for "swap or sell" carry on as swaps, items that were only for sale are hidden until their owner chooses again, and buy requests that were already open can still be finished.

## Try it locally

Needs Java 11+ and the Firebase CLI. Nothing here touches the live database.

```bash
pnpm local
```

This starts the Firebase emulators and the site at http://localhost:3100, with sample members, items and responses. The sign-ins are printed when it is ready, and set at the top of `scripts/local.mjs`. Everything resets when you stop it with Ctrl+C.

Don't use `pnpm dev` to try rule changes: it talks to the live project, whose rules only change when you deploy them.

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
| `pnpm local` | Site plus emulators and sample data |
| `pnpm lint`  | Run ESLint                      |

## Deployment

Import the repository into Vercel. The framework preset (Next.js) and pnpm are detected automatically. Add the environment variables listed under **Configuration**.

Phone and browser notifications need two more, for the server only: `FIREBASE_SERVICE_ACCOUNT` (the Firebase service account key file) and `CRON_SECRET` (any long random text, for the daily reminders in `vercel.json`). See `.env.example`; how it works is in `firebase/SCHEMA.md`.

### Shop payments

Checkout stays closed until the three `RAZORPAY_*` variables are set. To open it:

1. Get a Razorpay account with **Route** switched on.
2. Add the API key and secret to Vercel, and a webhook to `/api/payments/webhook` with the events `payment.captured` and `payment.authorized`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. For each brand, create a linked account in Razorpay Route and paste its ID on the brand's page in the admin panel.

Try it with Razorpay's test keys first.

## Light and dark

Everyone chooses System, Light or Dark from the sun or moon icon in the top bar. It is also at the bottom of the profile and in the footer. `src/lib/look.ts` holds the choice (in the browser only) and the script that sets `data-theme` on `<html>` before the page shows.

Colours live at the top of `src/app/globals.css`. Brand colours (`violet`, `marigold`, `rani`…) never change. Use the role colours for everything else, so both themes work: `card` and `paper` for surfaces, `heading`, `ink` and `muted` for text, `link`, `line` and `edge`. Plain `bg-white` stays white in dark, and is only for things on a coloured band.

## Tests

With `pnpm local` running: `node scripts/test-market.mjs` (views, coins, shop, community) and `node scripts/test-push.mjs`. The rules tests need fresh emulators; see `firebase/SCHEMA.md`.
