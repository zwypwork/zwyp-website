import { firebase, usingEmulators } from "./client";

/**
 * Pop-up notifications in this browser, shown by public/sw.js even when Zwyp
 * is closed. The browser asks the person first, so turning them on always
 * starts from a tap.
 */
export type PushState =
  | "on"
  /** Not turned on yet, or turned off here. */
  | "off"
  /** The person said no in the browser's own prompt; only they can undo it. */
  | "blocked"
  /** iPhones and iPads allow it only for sites added to the Home Screen. */
  | "needs-install"
  | "unsupported";

/** This browser's token, kept while notifications are on. */
const TOKEN_KEY = "zwyp:push-token";

const read = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const write = (token: string | null) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage is blocked; notifications then need turning on again next visit.
  }
};

export function pushState(): PushState {
  if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    return apple && !window.matchMedia("(display-mode: standalone)").matches ? "needs-install" : "unsupported";
  }
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && read() ? "on" : "off";
}

async function currentToken(): Promise<string> {
  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  // The emulators have no messaging; the server only logs what it would send.
  if (usingEmulators) return read() ?? `local-browser-${crypto.randomUUID()}`;
  const { getMessaging, getToken } = await import("firebase/messaging");
  return getToken(getMessaging(firebase().app), { serviceWorkerRegistration });
}

async function tellServer(method: "POST" | "DELETE", token: string) {
  const idToken = await firebase().auth.currentUser?.getIdToken();
  const response = await fetch("/api/push/device", {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
    body: JSON.stringify(method === "POST" ? { token, platform: "web" } : { token }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Notifications ${method} failed: ${response.status}`);
}

/** Call straight from a tap: browsers ignore the question otherwise. */
export async function turnOnPush(): Promise<PushState> {
  if ((await Notification.requestPermission()) !== "granted") return pushState();
  const token = await currentToken();
  await tellServer("POST", token);
  write(token);
  return pushState();
}

/** Tokens change now and then, so each visit makes sure the server has the current one. */
export async function refreshPush() {
  if (pushState() !== "on") return;
  try {
    const token = await currentToken();
    await tellServer("POST", token);
    write(token);
  } catch (error) {
    console.warn("Notifications not refreshed", error);
  }
}

/**
 * Stops notifications here. Also runs at sign-out, so the next person on this
 * browser doesn't see someone else's alerts, even if the server can't be reached.
 */
export async function turnOffPush() {
  const token = read();
  if (!token) return;
  write(null);
  try {
    await tellServer("DELETE", token);
  } catch (error) {
    console.warn("Notifications not removed on the server", error);
    const registration = await navigator.serviceWorker.getRegistration("/");
    await (await registration?.pushManager.getSubscription())?.unsubscribe();
  }
}
