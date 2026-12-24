import { webhookSigned } from "@/lib/server/payments";
import { paymentArrived } from "@/lib/server/shop";

/** Called by Razorpay for `payment.captured` and `payment.authorized`. */
export async function POST(request: Request) {
  const body = await request.text();
  if (!webhookSigned(body, request.headers.get("x-razorpay-signature") ?? "")) return Response.json({ error: "Bad signature." }, { status: 401 });
  const event = JSON.parse(body);
  const orderId = event.payload?.payment?.entity?.order_id;
  // An error here makes Razorpay try again later.
  if (typeof orderId === "string") await paymentArrived(orderId);
  return Response.json({ ok: true });
}
