import { effectiveStatus } from "@/lib/firebase/deals";
import type { Deal } from "@/types/market";

/** True when the deal is waiting on this member to do something. */
export function needsMe(deal: Deal, uid: string, now = Date.now()) {
  const status = effectiveStatus(deal, now);
  if (status === "pending") return deal.ownerId === uid;
  if (status === "countered") return deal.requesterId === uid;
  if (status === "accepted") return !deal.doneBy.includes(uid);
  if (status === "completed") return !deal.ratedBy.includes(uid);
  return false;
}
