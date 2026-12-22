import { firebase } from "./client";

/**
 * Asks the server to ring people's phones. Best effort: the alert is already
 * in their inbox, so a failure here only means the phone stays quiet.
 */
async function ask(path: string, body: object) {
  try {
    const token = await firebase().auth.currentUser?.getIdToken();
    if (!token) return;
    await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      // Still sent if the member moves to another page straight away.
      keepalive: true,
    });
  } catch (error) {
    console.warn("Phone not notified", error);
  }
}

/** Sends an alert left in someone's inbox to their phones too. */
export const pushAlert = (to: string, id: string) => ask("/api/push/alert", { to, id });

/** Tells nearby members who want something like this item that it is up. */
export const pushListing = (id: string) => ask("/api/push/listing", { id });
