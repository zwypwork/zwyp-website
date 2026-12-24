import { z } from "zod";
import { recordView, setSaved, trendingFor } from "@/lib/server/activity";
import { memberRoute } from "@/lib/server/member-route";
import { routes } from "@/lib/server/member-routes";
import { idShape, nothing } from "@/lib/validation/shapes";

export const POST = routes({
  view: memberRoute(z.object({ id: idShape }), (uid, body) => recordView(uid, body.id)),
  save: memberRoute(z.object({ id: idShape, saved: z.boolean() }), (uid, body) => setSaved(uid, body.id, body.saved)),
  trending: memberRoute(nothing, (uid) => trendingFor(uid)),
});
