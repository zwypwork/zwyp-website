import { z } from "zod";
import { memberRoute } from "@/lib/server/member-route";
import { forgetDevice, saveDevice } from "@/lib/server/push";

const token = z.string().min(20).max(4096);

/** Signs this phone or browser up for the caller's notifications. */
export const POST = memberRoute(z.object({ token, platform: z.enum(["android", "ios", "web"]) }), async (uid, body) => {
  await saveDevice(uid, body.token, body.platform);
  return { ok: true };
});

/** Stops them, when the caller signs out or turns them off. */
export const DELETE = memberRoute(z.object({ token }), async (uid, body) => {
  await forgetDevice(uid, body.token);
  return { ok: true };
});
