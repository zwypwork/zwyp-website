import "server-only";
import { cacheLife } from "next/cache";
import type { ListingType } from "@/types/market";

/** What the public pages show of a live item. Leaves out who owns it. */
export type PublicListing = {
  id: string;
  title: string;
  photo: string | null;
  categoryId: string;
  type: ListingType;
  wantInReturn: string | null;
  place: string | null;
};

type Value = { stringValue?: string; arrayValue?: { values?: Value[] }; mapValue?: { fields?: Fields } };
type Fields = Record<string, Value>;

const emulator = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";
const project = emulator ? "demo-zwyp" : process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const host = emulator ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com";

const text = (value?: Value) => value?.stringValue || null;

function toPublic(name: string, fields: Fields): PublicListing | null {
  const type = text(fields.type);
  const title = text(fields.title);
  // Items still marked for sale, from before selling ended, aren't on Browse either.
  if (!title || type === "sell") return null;
  const location = fields.location?.mapValue?.fields;
  return {
    id: name.split("/").pop() ?? "",
    title,
    photo: text(fields.photos?.arrayValue?.values?.[0]),
    categoryId: text(fields.categoryId) ?? "other",
    type: type === "give" || type === "either" ? type : "swap",
    wantInReturn: type === "give" ? null : text(fields.wantInReturn),
    place: [text(location?.areaName), text(location?.cityName)].filter(Boolean).join(", ") || null,
  };
}

/**
 * Live items, newest first, for pages built on the server. Asked for the way a
 * signed-out visitor would, with no key, so the database rules still decide
 * what may be seen. Kept for 15 minutes; empty if the database can't be reached.
 */
export async function publicListings(): Promise<PublicListing[]> {
  "use cache";
  try {
    if (!project) throw new Error("No Firebase project is set.");
    const response = await fetch(`${host}/v1/projects/${project}/databases/(default)/documents:runQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "listings" }],
          select: { fields: ["title", "photos", "categoryId", "type", "wantInReturn", "location"].map((fieldPath) => ({ fieldPath })) },
          where: { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: "active" } } },
          orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
          limit: 200,
        },
      }),
    });
    if (!response.ok) throw new Error(`Firestore answered ${response.status}`);
    const rows = (await response.json()) as { document?: { name: string; fields?: Fields } }[];
    cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
    return rows.flatMap((row) => (row.document ? (toPublic(row.document.name, row.document.fields ?? {}) ?? []) : []));
  } catch (error) {
    console.error("Public listings failed to load", error);
    cacheLife({ stale: 300, revalidate: 60, expire: 3600 });
    return [];
  }
}
