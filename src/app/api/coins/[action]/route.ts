import { z } from "zod";
import { featureListing, rewardMySwap, scratchCard, syncCoins } from "@/lib/server/coins";
import { memberRoute } from "@/lib/server/member-route";
import { routes } from "@/lib/server/member-routes";
import { idShape, nothing } from "@/lib/validation/shapes";

const withId = z.object({ id: idShape });

export const POST = routes({
  sync: memberRoute(nothing, (uid) => syncCoins(uid)),
  reward: memberRoute(withId, (uid, body) => rewardMySwap(uid, body.id)),
  scratch: memberRoute(withId, (uid, body) => scratchCard(uid, body.id)),
  feature: memberRoute(withId, (uid, body) => featureListing(uid, body.id)),
});
