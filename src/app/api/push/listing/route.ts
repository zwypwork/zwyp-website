import { after } from "next/server";
import { z } from "zod";
import { memberRoute } from "@/lib/server/member-route";
import { tellPeopleWhoWant } from "@/lib/server/matches";

/** Called after publishing an item, to tell nearby members who are looking for one. */
export const POST = memberRoute(z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/) }), async (uid, body) => {
  after(() => tellPeopleWhoWant(uid, body.id).catch((error) => console.error("Matching failed", error)));
  return { ok: true };
});
