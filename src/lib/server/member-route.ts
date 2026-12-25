import "server-only";
import type { z } from "zod";
import { adminAuth, serverReady, SetupError } from "./firebase-admin";
import { Refused } from "./market";

const reply = (status: number, error: string) => Response.json({ error }, { status });

/**
 * Wraps a route that members' phones and browsers call. Checks the Firebase ID
 * token in the Authorization header and the shape of the body, then runs the
 * handler with the caller's uid.
 */
export function memberRoute<T>(shape: z.ZodType<T>, handle: (uid: string, body: T) => Promise<object>) {
  return async (request: Request) => {
    const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return reply(401, "Sign in first.");
    if (!serverReady) return reply(503, "This isn't set up yet.");

    let uid: string;
    try {
      const claims = await adminAuth().verifyIdToken(token);
      if (claims.firebase.sign_in_provider === "anonymous") return reply(401, "Sign in first.");
      uid = claims.uid;
    } catch (error) {
      if (error instanceof SetupError) {
        // Ours to fix, not the member's: signing in again wouldn't help.
        console.error(error.message);
        return Response.json({ error: "Zwyp can't save this right now. The problem is on our side.", reason: error.reason }, { status: 503 });
      }
      console.warn("Refused a sign-in token", (error as { code?: string }).code);
      return reply(401, "Your sign-in has expired. Sign out, then sign in again.");
    }

    const body = shape.safeParse(await request.json().catch(() => null));
    if (!body.success) return reply(400, "Unexpected request.");

    try {
      return Response.json(await handle(uid, body.data));
    } catch (error) {
      if (error instanceof Refused) return reply(error.status, error.message);
      console.error("Request failed", new URL(request.url).pathname, error);
      return reply(500, "That didn't work.");
    }
  };
}
