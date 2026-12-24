"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { confirmPayment, type CheckoutInfo, type MyOrder } from "@/lib/firebase/shop";
import { formatPrice } from "@/lib/market/format";

type RazorpayResult = { razorpay_payment_id: string; razorpay_signature: string };
type RazorpayWindow = { Razorpay?: new (options: object) => { open: () => void } };

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if ((window as RazorpayWindow).Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Razorpay didn't load"));
    };
    document.head.append(script);
  });
}

/** Opens the payment partner's window. Resolves to `null` if the shopper closes it. */
async function collect(order: MyOrder, key: string) {
  await loadRazorpay();
  const { Razorpay } = window as RazorpayWindow;
  return new Promise<RazorpayResult | null>((resolve) => {
    new Razorpay!({
      key,
      order_id: order.paymentOrderId,
      amount: order.payable * 100,
      currency: "INR",
      name: "Zwyp",
      description: `${order.number}, ${order.product.title}`.slice(0, 250),
      prefill: order.address ? { name: order.address.name, contact: order.address.phone, method: "upi" } : { method: "upi" },
      method: { upi: true, card: false, netbanking: false, wallet: false, emi: false, paylater: false },
      theme: { color: "#5b21b6" },
      handler: (result: RazorpayResult) => resolve(result),
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
}

/** Pays for an order that is being held. The order page changes by itself once the server confirms. */
export function PayButton({ order, info }: { order: MyOrder; info: CheckoutInfo }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      const result = info.test
        ? { razorpay_payment_id: `pay_${order.paymentOrderId}`, razorpay_signature: "test" }
        : await collect(order, info.key!);
      if (result) await confirmPayment(order.id, result.razorpay_payment_id, result.razorpay_signature);
      else setError("You closed the payment. Nothing was charged.");
    } catch (cause) {
      setError(problem(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <FormAlert message={error} />
      <Button onClick={pay} loading={busy} loadingLabel="Waiting for your payment" disabled={!order.paymentOrderId}>
        {info.test ? `Test payment of ${formatPrice(order.payable)}` : `Pay ${formatPrice(order.payable)} by UPI`}
      </Button>
    </div>
  );
}
