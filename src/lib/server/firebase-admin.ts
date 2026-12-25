import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

/** Set when running against the local emulators, which need no key. */
export const usingEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

/** False until the service account is added, in which case nothing is sent to phones. */
export const serverReady = usingEmulators || Boolean(process.env.FIREBASE_SERVICE_ACCOUNT);

/** The service account can't be used, so nothing that needs the server works. The reason is safe to show: it holds no part of the key. */
export class SetupError extends Error {
  constructor(readonly reason: "key_unreadable" | "key_other_project") {
    super(`FIREBASE_SERVICE_ACCOUNT can't be used: ${reason}.`);
  }
}

/** Reads the key as raw or base64 JSON, forgiving what pasting into a settings page adds: quotes, line breaks or the variable's own name. */
function readAccount(pasted: string) {
  const raw = pasted
    .trim()
    .replace(/^FIREBASE_SERVICE_ACCOUNT\s*=\s*/, "")
    .replace(/^(['"`])([\s\S]*)\1$/, "$2")
    .trim();
  let account: { project_id?: string; client_email?: string; private_key?: string };
  try {
    account = JSON.parse(raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8"));
  } catch {
    throw new SetupError("key_unreadable");
  }
  if (!account.project_id || !account.client_email || !account.private_key) throw new SetupError("key_unreadable");
  // A key from another project would refuse every member's sign-in.
  const site = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (site && site !== account.project_id) throw new SetupError("key_other_project");
  return { projectId: account.project_id, clientEmail: account.client_email, privateKey: account.private_key.replace(/\\n/g, "\n") };
}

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
  const account = readAccount(raw);
  try {
    return initializeApp({ credential: cert(account), projectId: account.projectId });
  } catch {
    throw new SetupError("key_unreadable");
  }
}

export const adminDb = () => getFirestore(app());
export const adminAuth = () => getAuth(app());
export const adminMessaging = () => getMessaging(app());
