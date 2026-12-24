import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { usingEmulators } from "./firebase-admin";

/**
 * Money moves only through Razorpay, a licensed payment partner. Each order is
 * split when it is paid: the brand's share goes to the brand's own Razorpay
 * linked account (Razorpay Route) and the rest is Zwyp's commission, so Zwyp
 * never holds money that belongs to a brand.
 */
const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

/** On the local emulators no money moves: paying is a button. */
export const testPayments = usingEmulators && !KEY_ID;
export const paymentsReady = testPayments || Boolean(KEY_ID && KEY_SECRET && WEBHOOK_SECRET);
export const paymentKey = KEY_ID ?? null;

const paise = (rupees: number) => Math.round(rupees * 100);

async function razorpay<T>(method: "GET" | "POST", path: string, body?: object): Promise<T> {
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Razorpay ${method} ${path} failed: ${response.status} ${await response.text()}`);
  return response.json() as Promise<T>;
}

type Payment = { id: string; order_id: string; status: "created" | "authorized" | "captured" | "refunded" | "failed"; amount: number; amount_refunded: number };

export async function startPayment(order: { id: string; number: string; payable: number; brandShare: number; brandAccount: string }) {
  if (testPayments) return `test_${order.id}`;
  const created = await razorpay<{ id: string }>("POST", "/orders", {
    amount: paise(order.payable),
    currency: "INR",
    receipt: order.number,
    notes: { zwypOrder: order.id },
    transfers: [{ account: order.brandAccount, amount: paise(order.brandShare), currency: "INR", notes: { zwypOrder: order.id } }],
  });
  return created.id;
}

const matches = (signature: string, text: string, secret: string) => {
  const expected = Buffer.from(createHmac("sha256", secret).update(text).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
};

/** Checks what the browser says after paying. */
export function paymentSigned(paymentOrderId: string, paymentId: string, signature: string) {
  if (testPayments) return paymentId === `pay_${paymentOrderId}`;
  return matches(signature, `${paymentOrderId}|${paymentId}`, KEY_SECRET!);
}

export const webhookSigned = (body: string, signature: string) => Boolean(WEBHOOK_SECRET) && matches(signature, body, WEBHOOK_SECRET!);

/** The payment that settled an order, taking the money if it was only authorised. `null` if unpaid. */
export async function findPayment(paymentOrderId: string, payable: number): Promise<string | null> {
  if (testPayments) return null;
  const { items } = await razorpay<{ items: Payment[] }>("GET", `/orders/${paymentOrderId}/payments`);
  const paid = items.find((item) => item.status === "captured" && item.amount === paise(payable));
  if (paid) return paid.id;
  const waiting = items.find((item) => item.status === "authorized" && item.amount === paise(payable));
  if (!waiting) return null;
  await razorpay("POST", `/payments/${waiting.id}/capture`, { amount: waiting.amount, currency: "INR" });
  return waiting.id;
}

/** Sends the whole payment back, taking the brand's share back too. Safe to repeat. */
export async function refundPayment(paymentId: string) {
  if (testPayments) return;
  const payment = await razorpay<Payment>("GET", `/payments/${paymentId}`);
  const left = payment.amount - payment.amount_refunded;
  if (left <= 0) return;
  await razorpay("POST", `/payments/${paymentId}/refund`, { amount: left, reverse_all: 1 });
}
