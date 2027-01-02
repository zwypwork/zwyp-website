# Zwyp data model

The website and the Flutter app share one Firebase project. This file is the single reference for how data is stored. Security rules (`firestore.rules`, and `storage.rules` once Storage is back) enforce the shapes below, so update them together.

Conventions:

- Field names are `camelCase`; collection names are plural `camelCase`.
- Document IDs for user-owned data equal the Firebase Auth `uid`.
- Timestamps are Firestore `timestamp` values written with `serverTimestamp()`.
- Reference data (locations, categories) is stored by stable ID *and* display name, so documents read correctly on their own without lookups.

## Firestore

### `users/{uid}` — public profile

Any signed-in member can open one by its ID, but nobody can list or search them; writable by the owner only.

| Field | Type | Notes |
| --- | --- | --- |
| `uid` | string | Same as the document ID. |
| `displayName` | string | 2–40 characters. |
| `photoUrl` | string \| null | HTTPS URL of the avatar (Cloudinary for now; see **Photos**). |
| `bio` | string \| null | Up to 160 characters. |
| `location` | map \| null | See **Location** below. `null` until onboarding sets it. |
| `wants` | map | What the member is looking for. See **Wants**. |
| `stats` | map | `{ itemsListed: number, swapsCompleted: number }`. Written as 0 on creation and **never updated** (there is no backend yet, and clients can't change it). Don't display it: work the numbers out from the member's listings and ratings, as the website does. |
| `onboarding` | map | `{ completed: boolean, completedAt: timestamp \| null }`. |
| `createdAt` | timestamp | Set once on creation. |
| `updatedAt` | timestamp | Set on every write. |

**Location**

| Field | Type | Example |
| --- | --- | --- |
| `countryCode` | string | `"IN"` |
| `stateId` / `stateName` | string | `"ka"` / `"Karnataka"` |
| `cityId` / `cityName` | string | `"ka-bengaluru"` / `"Bengaluru"` |
| `areaId` / `areaName` | string \| null | `"ka-bengaluru-indiranagar"` / `"Indiranagar"` |

**Wants**

| Field | Type | Notes |
| --- | --- | --- |
| `categoryIds` | string[] | IDs from `data/categories.json`, up to 20. |
| `keywords` | string[] | Specific items, lower-case, up to 15 (e.g. `"road bike"`). |

Example:

```json
{
  "uid": "Yx3…",
  "displayName": "Aarav Mehta",
  "photoUrl": "https://res.cloudinary.com/…/image/upload/…/avatar.jpg",
  "bio": null,
  "location": {
    "countryCode": "IN",
    "stateId": "ka", "stateName": "Karnataka",
    "cityId": "ka-bengaluru", "cityName": "Bengaluru",
    "areaId": "ka-bengaluru-indiranagar", "areaName": "Indiranagar"
  },
  "wants": { "categoryIds": ["bikes", "music"], "keywords": ["road bike"] },
  "stats": { "itemsListed": 0, "swapsCompleted": 0 },
  "onboarding": { "completed": true, "completedAt": "2026-12-03T10:15:00Z" },
  "createdAt": "2026-12-03T10:02:00Z",
  "updatedAt": "2026-12-03T10:15:00Z"
}
```

### `users/{uid}/private/account` — account details

Readable and writable by the owner only. Never shown to other members.

| Field | Type | Notes |
| --- | --- | --- |
| `email` | string \| null | Email from the sign-in provider. |
| `providers` | string[] | e.g. `["password"]`, `["google.com"]`, `["apple.com"]`. |
| `createdAt` | timestamp | |
| `updatedAt` | timestamp | |

### `listings/{id}`: things members offer

Live (`active`) listings are readable by anyone, so visitors can browse before signing in. `reserved`, `swapped`, `given` and `sold` are readable by signed-in members (past deals show them). `draft`, `paused` and `removed` are readable by the owner and admins only, so a query for another member's listings must filter on `status in [active, reserved, swapped, given, sold]`. Only the owner creates and edits a listing. A deal moves it between `active`, `reserved` and `swapped` / `given` (the rules check the deal in the same batch). Admins can set `removed`. An owner can put a `reserved` item back to `active` if its deal no longer holds it (cancelled, declined, expired or missing). Listings are never deleted, so past deals still read correctly.

| Field | Type | Notes |
| --- | --- | --- |
| `ownerId` | string | Auth uid of the owner. |
| `owner` | map | `{ displayName, photoUrl }` copied so feed cards need no lookups. |
| `title` | string | 3–80 characters. |
| `description` | string | Up to 1000 characters. |
| `categoryId` | string | From `data/categories.json`. |
| `condition` | string | `new`, `like_new`, `good`, `fair`. |
| `photos` | string[] | 1–6 Cloudinary URLs. The first is the cover. |
| `type` | string | `swap`, `give` or `either` (swap or give away). Items from before selling between members ended may still hold `both` (read as `swap`) or `sell` (hidden until the owner chooses a new type). |
| `wantInReturn` | string \| null | What the owner would like for it, 2–200 characters. Optional. Always `null` when `type` is `give`. |
| `price` | int \| null | Always `null`. Only old items for sale hold a price. |
| `location` | map | Same shape as the profile **Location**. |
| `status` | string | `draft`, `active`, `paused`, `reserved`, `swapped`, `given`, `removed`. `sold` only on items bought before selling ended. |
| `dealId` | string \| null | The deal that reserved it. |
| `searchText` | string | Lower-case title for search. |
| `views` | int | People who opened it, once a day each. Server only. |
| `featuredUntil` | timestamp \| null | Shown first on Browse until then. Server only. |
| `createdAt` / `updatedAt` | timestamp | |

### `deals/{id}`: responses and the deals they become

A response to a listing is a `pending` deal; the owner picks one, which becomes `accepted`. What someone can send depends on the listing: `swap` needs an item in return, `give` takes none, `either` allows both. Each member has at most one open response per listing (checked by the clients, not the rules). Only the two participants can read a deal.

```
pending ──owner──▶ accepted ──both mark done──▶ completed
   │  └─owner──▶ countered ──requester──▶ accepted / declined
   ├─owner──▶ declined
   ├─either──▶ cancelled          accepted ──either──▶ cancelled (listings go back to active)
   └─after 48 h──▶ expired
```

When an offer is accepted, other open offers involving the same items can never go through. The member who accepts closes the ones they're part of (status `cancelled`, an alert to the other person), and each member's client closes its own remaining ones on next load. An owner deleting an item closes its open offers the same way. Paused items keep their offers.

| Field | Type | Notes |
| --- | --- | --- |
| `kind` | string | `swap` (an item in return) or `give` (asking for it free). `buy` only on requests made before selling ended; they can still be finished, not created. |
| `status` | string | See the diagram above. |
| `listing` | map | Snapshot of the asked-for listing: `{ id, title, photo }` (older ones also hold `price`). |
| `ownerId` / `requesterId` | string | Owner of `listing`, and the member asking. |
| `participants` | string[] | `[requesterId, ownerId]`. |
| `people` | map | uid → `{ displayName, photoUrl }`. |
| `offered` | map \| null | Swaps: snapshot of the requester's item. |
| `listingIds` | string[] | Every listing the deal reserves. |
| `note` | string \| null | Why the owner should pick them, 10–300 characters. Required when asking for a give-away; `null` on swaps. |
| `counter` | map \| null | `{ listing, note }`: the owner asking for a different item of the requester's. Swaps only. |
| `price` | int \| null | Old buy requests only. `null` otherwise. |
| `doneBy` / `ratedBy` | string[] | uids that marked done / rated. Each member can only add themselves. |
| `cancelledBy` | string \| null | |
| `lastMessage` | map \| null | `{ text, senderId, at }` for the deals list. |
| `expiresAt` | timestamp | 48 hours after the offer (or counter). Expiry is recorded by whoever opens the deal next. |
| `firstDoneAt` | timestamp \| null | Starts the 7-day "raise an issue" nudge. |
| `createdAt` / `updatedAt` | timestamp | |

`deals/{id}/messages/{id}`: chat, open while the deal is `accepted`. Once both confirm it can only be read; the last person's comment is saved in the same batch as their confirmation. `{ senderId, text (1–1000), createdAt }`. Messages can't be edited or deleted.

### `ratings/{dealId}_{raterId}`

One per member per completed deal. `{ dealId, raterId, rateeId, raterName, stars (1–5), review, createdAt }`. Readable by signed-in members. Profile stats (swaps done, average rating) are computed from listings and ratings.

### `users/{uid}/notifications/{id}`

`{ type, title, body, link, fromUid, read, createdAt, pushedAt? }`. `link` is an in-site path. Members can only write to the other person in the deal `link` points to (`message` only while its chat is open). Only the recipient reads them, and can only change `read` or delete.

| Written by | Types |
| --- | --- |
| The member who acted | `deal_new`, `deal_accepted`, `deal_declined`, `deal_countered`, `deal_cancelled`, `message`, `done_reminder`, `rate_request`, `rated_you` |
| The website's server | `item_match` (someone nearby listed a thing you want), `offer_expiring` (your answer is due within a day), `meet_reminder` (an accepted deal has gone quiet for 3 days), `scratch_card`, `order_new`, `order_update`, `post_comment`, `brand_update` |

`pushedAt` is set by the server when it sends the alert to the recipient's phones, so each goes out once.

### Phone notifications (server only)

Phones are rung by the website's server (`src/lib/server`, `src/app/api`) through Firebase Cloud Messaging. No security rule opens these collections, so clients can't read or write them.

| Collection | Contents |
| --- | --- |
| `devices/{sha256 of token}` | `{ uid, token, platform (android \| ios \| web), updatedAt }`. One per phone or browser; it belongs to whoever signed in last. Removed at sign-out, or when the app is gone from the phone. |
| `matchRuns/{listingId}` | `{ at }`. The item has already been matched to members' wants. |
| `matchRhythm/{uid}` | `{ at }`. When the member's phone last rang for a match (at most every 3 hours). |

| Route | Called by | Does |
| --- | --- | --- |
| `POST` / `DELETE /api/push/device` | App and website | Signs a phone up, or removes it. |
| `POST /api/push/alert` | App and website | Sends an alert the caller just wrote to the recipient's phones, if both are in the deal and neither the alert was sent before nor the caller is blocked. |
| `POST /api/push/listing` | App and website | Alerts members in the same city who want the item. |
| `GET /api/cron/reminders` | Vercel, daily at 10:00 India time | Sends `offer_expiring` and `meet_reminder`, gives missed scratch cards, drops unpaid orders, retries refunds and clears old activity. |

### `users/{uid}/blocks/{blockedUid}`

`{ createdAt }`. Owner only. Blocked members' listings are hidden from the feed.

### `deletedAccounts/{uid}` (server only)

`{ at, photosRemoved, clearAfter }`, left by `POST /api/account/delete`. While it exists the rules refuse a new profile for that uid. `clearAfter` is set when a report about the member was still open: their messages are kept until then, and the daily run removes them. Photos have to be deleted in Cloudinary's console: `{uid}` under `zwyp/users`, `zwyp/listings`, `zwyp/community` and `zwyp/shop`. The admin's Deleted accounts page lists who is waiting and sets `photosRemoved`.

### `reports/{id}`

`{ reporterId, targetType (listing | user | product | brand | order | post | comment), targetId, targetLabel, reason, details, status (open | resolved | dismissed), createdAt }`. Any member can create; only admins can read and update.

A comment's `targetId` is `{postId}_{commentId}`.

### Views, coins, Shop and Community

Written only by the website's server and the admin panel. Browsers read what the last column says and can't write any of it.

| Path | Contents | Read by |
| --- | --- | --- |
| `settings/market` | Prizes, limits, coin value, commission, `shopOpen`. Missing values fall back to `src/lib/config/market.ts`. | Anyone |
| `users/{uid}/saves/{listingId}` | Saved items | The member |
| `listingActivity/{id}` | One per view, save or response in the last days, for Trending | Nobody |
| `listingStats/{listingId}` | `{ ownerId, views, saves, days }` | The owner |
| `trending/{cityId}` | `{ items, updatedAt }`, worked out again when it is over 10 minutes old | Nobody; `POST /api/listings/trending` serves it |
| `wallets/{uid}` | `{ available, pending, expiring, firstRewardDone }`. Always the total of the member's open lots. | The member |
| `coinLedger/{id}` | Every coin change. Coins that came in also hold `remaining`, `availableAt` and `expiresAt`. | The member |
| `scratchCards/{dealId}_{uid}` | `{ state, amount (null until opened), bonus, expiresAt }` | The member |
| `cardPrizes/{same id}` | The prize before the card is opened | Nobody |
| `swapRewards`, `rewardPairs`, `rewardDays`, `limits`, `counters` | Keep rewards to once a swap, and stop abuse | Nobody |
| `brands/{ownerUid}` | `{ name, about, status (pending, approved, rejected, suspended), canSell, rating }` | Members once approved, and the owner |
| `brandPrivate/{ownerUid}` | Contact, GSTIN, Razorpay linked account | The owner |
| `products/{id}` | Price in whole rupees, stock, `coinPercent`, delivery, returns | Members while active, and the brand |
| `orders/{id}` | `awaiting_payment`, `placed`, `packed`, `sent`, `delivered` or `cancelled`; amounts, address, `refund (due, done)`. The address is removed if it was never paid | Shopper, and the brand once paid |
| `brandReviews/{orderId}` | One per delivered order | Members |
| `brandChats/{brandId}_{shopperId}` | With `messages` | Both sides |
| `posts/{id}` | `text`, `photo`, and `items` (up to 3 of the author's own listings: `id, title, photo, type` as they were). A post about a delivered order takes the order's ID and adds `product`, `brandId`, `brandName`, `usedCoins`. With `comments` (each may carry one `item`) and `likes` | Everyone, while live. A like only by its member |

Coin balances must only change through `src/lib/server/coins.ts`, or `src/lib/coins.ts` in the admin panel.

### `admins/{uid}`

Marks a member as an admin, which opens `/admin`. Add the document by hand in the Firebase console (any fields, e.g. `{ note: "founder" }`). Clients can't write it.

## Photos

The rules accept photo links from Cloudinary, Google accounts and Unsplash (sample data) only. The website's Content-Security-Policy loads images from the same places.

Photos are stored on **Cloudinary** while the Firebase project stays on the free Spark plan. Both clients upload with an unsigned upload preset and save the returned `secure_url` as `photoUrl`; Cloudinary resizes and crops on delivery.

| Cloudinary folder | Contents |
| --- | --- |
| `zwyp/users/{uid}/avatar` | Profile photos. JPEG, PNG or WebP under 5 MB (limits set on the upload preset). |
| `zwyp/listings/{uid}` | Listing photos, resized in the browser to at most 1600 px before upload. |

Unsigned uploads can't delete, so replaced photos stay in Cloudinary until removed in its console.

### Cloud Storage (switched off)

Not deployed for now (`firebase.json` has no `storage` entry). To move back, add `"storage": { "rules": "storage.rules" }` and the storage emulator (port 9199) to `firebase.json`, upgrade the project to Blaze, deploy the rules, and point both clients' uploaders back at Storage. Existing Cloudinary URLs keep working, or can be copied into Storage and `photoUrl` rewritten.

| Path | Contents |
| --- | --- |
| `users/{uid}/avatar/{fileName}` | Profile photo. JPEG, PNG or WebP under 5 MB. Readable by signed-in members. |

## Reference data

Bundled with both clients so they work offline and stay fast:

- `data/locations.in.json`: states and union territories → cities → areas. A city with an empty `areas` list skips the area step.
- `data/categories.json`: item categories.

City and area IDs are not stored in the file; both clients derive them with the same slug rule:

```
cityId = `${stateId}-${slug(cityName)}`
areaId = `${cityId}-${slug(areaName)}`
slug(s) = lower-case, every run of characters outside [a-z0-9] replaced by "-", leading/trailing "-" removed
```

The Flutter app keeps copies under `assets/data/`. When editing either file, copy it to the app as well.

## Local development

Run the emulators from this folder (requires Java 11+):

```bash
firebase emulators:start --project demo-zwyp
```

Check the rules against the whole deal flow (about 100 checks):

```bash
firebase emulators:exec --only auth,firestore --project demo-zwyp "node ../scripts/test-flow.mjs"
```

The same way, `test-rules.mjs` checks who can read coins, orders and posts, and that no browser can write them. With `pnpm local` running, `node scripts/test-security.mjs` plays an outsider and tries to read or change other members' data through the rules and every server route.
