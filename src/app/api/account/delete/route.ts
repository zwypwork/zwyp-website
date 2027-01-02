import { z } from "zod";
import { deleteAccount } from "@/lib/server/account";
import { memberRoute } from "@/lib/server/member-route";

/** A busy account can take a while to clear. */
export const maxDuration = 60;

/** Closes the caller's own account for good. `sure` keeps a stray empty call from doing it. */
export const POST = memberRoute(z.object({ sure: z.literal(true) }), (uid) => deleteAccount(uid));
