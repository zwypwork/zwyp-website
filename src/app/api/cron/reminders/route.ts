import { timingSafeEqual } from "node:crypto";
import { serverReady } from "@/lib/server/firebase-admin";
import { sendReminders } from "@/lib/server/reminders";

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
  if (!serverReady) return Response.json({ error: "Phone notifications aren't set up yet." }, { status: 503 });
  return Response.json(await sendReminders());
}
