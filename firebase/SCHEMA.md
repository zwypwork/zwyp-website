# Zwyp data model

The website and the Flutter app share one Firebase project. This file is the single reference for how data is stored. Security rules (`firestore.rules`, `storage.rules`) enforce the shapes below, so update them together.

Conventions:

- Field names are `camelCase`; collection names are plural `camelCase`.
- Document IDs for user-owned data equal the Firebase Auth `uid`.
- Timestamps are Firestore `timestamp` values written with `serverTimestamp()`.
- Reference data (locations, categories) is stored by stable ID *and* display name, so documents read correctly on their own without lookups.

## Firestore

### `users/{uid}` — public profile

Readable by any signed-in member; writable by the owner only.

| Field | Type | Notes |
| --- | --- | --- |
| `uid` | string | Same as the document ID. |
| `displayName` | string | 2–40 characters. |
| `photoUrl` | string \| null | Download URL of the avatar in Storage. |
| `bio` | string \| null | Up to 160 characters. |
| `location` | map \| null | See **Location** below. `null` until onboarding sets it. |
| `wants` | map | What the member is looking for. See **Wants**. |
| `stats` | map | `{ itemsListed: number, swapsCompleted: number }`. Starts at 0; only trusted backend code may change it. |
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
  "photoUrl": "https://firebasestorage.googleapis.com/…",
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

## Cloud Storage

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
