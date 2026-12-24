import "server-only";
import { createHash } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import type { MulticastMessage } from "firebase-admin/messaging";
import type { NotificationType } from "@/types/market";
import { adminDb, adminMessaging, usingEmulators } from "./firebase-admin";

/** Phones and browsers signed in to an account. Server only: no security rule opens it. */
const DEVICES = "devices";

/** More phones than anyone uses; the oldest are ignored beyond this. */
const MAX_DEVICES = 10;

export type Alert = { type: NotificationType; title: string; body: string; link: string };

/** Android notification channels. The app creates them; see MainActivity.kt. */
const CHANNEL: Record<NotificationType, "deals" | "messages" | "reminders" | "matches"> = {
  deal_new: "deals",
  deal_accepted: "deals",
  deal_declined: "deals",
  deal_countered: "deals",
  deal_cancelled: "deals",
  message: "messages",
  done_reminder: "deals",
  rate_request: "reminders",
  rated_you: "deals",
  offer_expiring: "reminders",
  meet_reminder: "reminders",
  item_match: "matches",
  scratch_card: "deals",
  order_new: "deals",
  order_update: "deals",
  post_comment: "messages",
  brand_update: "deals",
};

const deviceRef = (token: string) =>
  adminDb().collection(DEVICES).doc(createHash("sha256").update(token).digest("hex"));

/** A phone belongs to whoever signed in on it last. */
export async function saveDevice(uid: string, token: string, platform: string) {
  await deviceRef(token).set({ uid, token, platform, updatedAt: FieldValue.serverTimestamp() });
}

export async function forgetDevice(uid: string, token: string) {
  const ref = deviceRef(token);
  const device = await ref.get();
  if (device.get("uid") === uid) await ref.delete();
}

export async function hasBlocked(uid: string, otherUid: string) {
  return (await adminDb().doc(`users/${uid}/blocks/${otherUid}`).get()).exists;
}

/** Shows an alert on every phone the member is signed in on. Returns how many it reached. */
export async function push(uid: string, id: string, alert: Alert, photo?: string): Promise<number> {
  const devices = await adminDb().collection(DEVICES).where("uid", "==", uid).get();
  const phones = devices.docs
    .sort((a, b) => (b.get("updatedAt")?.toMillis() ?? 0) - (a.get("updatedAt")?.toMillis() ?? 0))
    .slice(0, MAX_DEVICES);
  if (phones.length === 0) return 0;

  // Messages from one chat replace each other instead of piling up.
  const tag = alert.type === "message" ? alert.link : id;
  const message: MulticastMessage = {
    tokens: phones.map((phone) => phone.get("token") as string),
    notification: { title: alert.title, body: alert.body, ...(photo ? { imageUrl: photo } : {}) },
    data: { id, to: uid, type: alert.type, link: alert.link },
    android: { priority: "high", notification: { channelId: CHANNEL[alert.type], tag } },
    // Browsers show it themselves; see public/sw.js. Undelivered ones are dropped after a day.
    webpush: { headers: { Urgency: "high", TTL: "86400" } },
    apns: { payload: { aps: { sound: "default", threadId: alert.link } } },
  };

  if (usingEmulators) {
    // The emulators have no phone messaging, so show what would have gone out.
    console.info("Push (not sent, emulators)", JSON.stringify(message));
    return phones.length;
  }

  const result = await adminMessaging().sendEachForMulticast(message);
  await Promise.all(
    result.responses.map((response, index) => {
      if (response.success) return undefined;
      // The app was removed from this phone, or its token was replaced.
      if (response.error?.code === "messaging/registration-token-not-registered") return phones[index].ref.delete();
      console.warn("Push not delivered", response.error?.code);
      return undefined;
    }),
  );
  return result.successCount;
}

/**
 * Leaves an alert in a member's inbox and shows it on their phones. The id
 * makes it happen once only: a second call with the same id does nothing.
 */
export async function alertOnce(uid: string, id: string, fromUid: string, alert: Alert, options: { photo?: string; quiet?: boolean } = {}) {
  try {
    await adminDb().doc(`users/${uid}/notifications/${id}`).create({
      ...alert,
      title: alert.title.slice(0, 120),
      body: alert.body.slice(0, 300),
      fromUid,
      read: false,
      createdAt: Timestamp.now(),
      pushedAt: Timestamp.now(),
    });
  } catch (error) {
    if ((error as { code?: number }).code === 6) return false; // already there
    throw error;
  }
  if (!options.quiet) await push(uid, id, alert, options.photo);
  return true;
}
