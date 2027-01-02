import { timingSafeEqual } from "node:crypto";
import { clearKeptMessages } from "@/lib/server/account";
import { clearOldActivity } from "@/lib/server/activity";
import { rewardMissedSwaps } from "@/lib/server/coins";
import { serverReady } from "@/lib/server/firebase-admin";
import { sendReminders } from "@/lib/server/reminders";
import { dropUnpaid, retryRefunds } from "@/lib/server/shop";

/** Vercel sends CRON_SECRET with each scheduled call (see vercel.json). Nobody else can run this. */
function allowed(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export async function GET(request: Request) {
  if (!allowed(request)) return Response.json({ error: "Not allowed." }, { status: 401 });
  if (!serverReady) return Response.json({ error: "This isn't set up yet." }, { status: 503 });
  // One part failing must not stop the others.
  const jobs = { reminders: sendReminders, cards: rewardMissedSwaps, unpaid: dropUnpaid, refunds: retryRefunds, cleared: clearOldActivity, accounts: () => clearKeptMessages() };
  const results = await Promise.allSettled(Object.values(jobs).map((job) => job()));
  const report = Object.keys(jobs).map((name, index) => {
    const result = results[index];
    if (result.status === "rejected") console.error(`Daily ${name} failed`, result.reason);
    return [name, result.status === "fulfilled" ? (result.value ?? "done") : "failed"];
  });
  const { reminders, ...rest } = Object.fromEntries(report);
  return Response.json({ ...(typeof reminders === "object" ? reminders : { reminders }), ...rest });
}
