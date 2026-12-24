import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { DEFAULT_SETTINGS, type MarketSettings } from "@/lib/config/market";
import type { UserLocation } from "@/types/user";
import { adminDb } from "./firebase-admin";

/** Something the caller asked for that can't happen. The message is shown to them. */
export class Refused extends Error {
  constructor(
    message: string,
    readonly status = 409,
  ) {
    super(message);
  }
}

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;

export const inFuture = (ms: number, from = Date.now()) => Timestamp.fromMillis(from + ms);

/** Calendar day in India, e.g. "2026-12-24". */
export const indianDay = (at = Date.now()) => new Date(at + 5.5 * HOUR).toISOString().slice(0, 10);

export async function marketSettings(): Promise<MarketSettings> {
  const stored = (await adminDb().doc("settings/market").get()).data() ?? {};
  const settings = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof MarketSettings)[]) {
    if (typeof stored[key] === typeof DEFAULT_SETTINGS[key]) Object.assign(settings, { [key]: stored[key] });
  }
  return settings;
}

export type Member = { uid: string; displayName: string; photoUrl: string | null; location: UserLocation | null };

export async function member(uid: string): Promise<Member> {
  const data = (await adminDb().doc(`users/${uid}`).get()).data();
  if (!data?.displayName) throw new Refused("Finish setting up your profile first.");
  return { uid, displayName: data.displayName, photoUrl: data.photoUrl ?? null, location: data.location ?? null };
}

/** Stops one member doing the same thing too often. */
export async function slowDown(uid: string, what: string, max: number, minutes: number) {
  const ref = adminDb().doc(`limits/${uid}_${what}`);
  await adminDb().runTransaction(async (transaction) => {
    const data = (await transaction.get(ref)).data();
    const fresh = !data || data.resetAt.toMillis() <= Date.now();
    if (!fresh && data.count >= max) throw new Refused("That's a lot in a short time. Wait a few minutes, then try again.", 429);
    transaction.set(ref, fresh ? { count: 1, resetAt: inFuture(minutes * 60_000) } : { ...data, count: data.count + 1 });
  });
}
