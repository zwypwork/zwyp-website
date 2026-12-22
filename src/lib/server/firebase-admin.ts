import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

/** Set when running against the local emulators, which need no key. */
export const usingEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

/** False until the service account is added, in which case nothing is sent to phones. */
export const serverReady = usingEmulators || Boolean(process.env.FIREBASE_SERVICE_ACCOUNT);

/**
 * Firebase Admin, signed in with the service account in FIREBASE_SERVICE_ACCOUNT
 * (the key file's JSON, raw or base64). It skips the security rules, so every
 * route using it must check for itself what the caller may do.
 */
function app(): App {
  const existing = getApps()[0];
  if (existing) return existing;
  if (usingEmulators) return initializeApp({ projectId: "demo-zwyp" });
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set.");
  const json = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  const account = JSON.parse(json);
  return initializeApp({ credential: cert(account), projectId: account.project_id });
}

export const adminDb = () => getFirestore(app());
export const adminAuth = () => getAuth(app());
export const adminMessaging = () => getMessaging(app());
