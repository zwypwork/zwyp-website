"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Dialog } from "@/components/market/dialog";
import { useLive, useNow } from "@/components/market/hooks";
import { ListingPhoto } from "@/components/market/listing-photo";
import { BackLink, EmptyState, PageLoader } from "@/components/market/page-bits";
import { ReportDialog } from "@/components/market/report-dialog";
import { StatusPill } from "@/components/market/status-pill";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { problem } from "@/lib/firebase/api";
import { abandonOrder, cancelOrder, moveOrder, openOrderChat, reviewBrand, subscribeOrder, type MyOrder } from "@/lib/firebase/shop";
import { formatPrice, timeLeft } from "@/lib/market/format";
import { useProfile } from "@/stores/session-store";
import type { OrderStatus } from "@/types/shop";
import { Lines, orderStatus, priceRows, StarPicker, TextArea } from "./bits";
import { PayButton } from "./pay";
import { useCheckoutInfo } from "./product-view";

/** One order, for the shopper who placed it or the brand that sells it. */
export function OrderView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const order = useLive<MyOrder | null>(id, subscribeOrder, null);
  const profile = useProfile();
  if (order === undefined || !profile) return <PageLoader label="Loading order" />;
  if (!order) {
    return (
      <>
        <BackLink href="/shop/orders" label="My orders" />
        <EmptyState title="This order isn't available" body="It may belong to someone else, or the link is wrong." />
      </>
    );
  }
  const seller = order.brandId === profile.uid;
  return (
    <div className="mx-auto w-full max-w-4xl">
      <BackLink href={seller ? "/shop/sell" : "/shop/orders"} label={seller ? "My shop" : "My orders"} />
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-8">
        <div className="surface flex flex-col gap-7 rounded-[20px] p-5 ring-1 ring-white sm:p-7">
          <Head order={order} seller={seller} />
          {order.status !== "awaiting_payment" && order.status !== "cancelled" && <Progress order={order} />}
          <Actions order={order} seller={seller} />
          {!seller && order.status === "delivered" && !order.reviewed && <Rate order={order} />}
        </div>
        <Details order={order} seller={seller} />
      </div>
    </div>
  );
}

function Head({ order, seller }: { order: MyOrder; seller: boolean }) {
  const pickup = order.fulfilment === "pickup";
  const coins = order.coinsUsed ? " Your coins are back in your wallet." : "";
  const text: Record<OrderStatus, [string, string]> = {
    awaiting_payment: ["Pay to place your order", `${order.brandName} gets your order as soon as the payment goes through.`],
    placed: seller
      ? ["New order", `Pack it, then mark it as packed so ${order.buyerName} knows.`]
      : ["Order placed", `${order.brandName} has your order and will start on it soon.`],
    packed: [seller ? "Packed" : "Your order is packed", pickup ? "It can be picked up once the brand marks it ready." : "It's waiting to be sent."],
    sent: pickup
      ? ["Ready to pick up", seller ? `Waiting for ${order.buyerName} to collect it.` : `Collect it from ${order.pickupAddress}.`]
      : [seller ? "Sent" : "On its way", order.tracking ? `Tracking: ${order.tracking}` : `${seller ? "Mark it delivered once it arrives." : `${order.brandName} has sent your order.`}`],
    delivered: [pickup ? "Picked up" : "Delivered", seller ? "This order is finished." : "Hope you like it."],
    cancelled: [
      orderStatus(order).label,
      order.cancelledBy === "timeout"
        ? `The payment didn't arrive in time, so nothing was bought.${coins}`
        : order.refund
          ? seller
            ? `${formatPrice(order.payable)} ${order.refund === "done" ? "went" : "goes"} back to ${order.buyerName}.`
            : `${formatPrice(order.payable)} is on its way back to you. Banks take up to 7 days.${coins}`
          : `Nothing was charged.${seller ? "" : coins}`,
    ],
  };
  const [title, body] = text[order.status];
  return (
    <div className="flex flex-col items-start gap-2">
      <StatusPill tone={orderStatus(order).tone}>{order.number}</StatusPill>
      <h1 className="font-display text-[2.1rem] leading-tight text-ink-violet">{title}</h1>
      <p className="text-[15px] leading-relaxed break-words text-muted">{body}</p>
    </div>
  );
}

const STEPS: OrderStatus[] = ["placed", "packed", "sent", "delivered"];

function Progress({ order }: { order: MyOrder }) {
  const at = STEPS.indexOf(order.status);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {STEPS.map((status, index) => (
        <li key={status} aria-current={index === at ? "step" : undefined} className="flex flex-col gap-2">
          <span className={clsx("h-1.5 rounded-full", index <= at ? "bg-violet" : "bg-line")} />
          <span className={clsx("text-[13px] leading-snug", index <= at ? "font-semibold text-ink" : "text-muted")}>
            {status === "placed" ? "Placed" : orderStatus({ ...order, status }).label}
          </span>
        </li>
      ))}
    </ol>
  );
}

type Move = { to: "packed" | "sent" | "delivered"; label: string };

function nextMove(order: MyOrder): Move | null {
  const pickup = order.fulfilment === "pickup";
  if (order.status === "placed") return { to: "packed", label: "Mark as packed" };
  if (order.status === "packed") return { to: "sent", label: pickup ? "Mark as ready to pick up" : "Mark as sent" };
  if (order.status === "sent") return { to: "delivered", label: pickup ? "Mark as picked up" : "Mark as delivered" };
  return null;
}

function Actions({ order, seller }: { order: MyOrder; seller: boolean }) {
  const info = useCheckoutInfo();
  const now = useNow();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [tracking, setTracking] = useState("");

  async function run(name: string, action: () => Promise<unknown>) {
    setBusy(name);
    setError(null);
    try {
      await action();
      setCancelling(false);
    } catch (cause) {
      setError(problem(cause));
    } finally {
      setBusy(null);
    }
  }

  const move = nextMove(order);
  const canCancel = seller ? ["placed", "packed", "sent", "delivered"].includes(order.status) : order.status === "placed";
  const left = order.payBy && now > 0 ? timeLeft(order.payBy, now) : null;

  return (
    <div className="flex flex-col gap-4 empty:hidden">
      {order.status === "awaiting_payment" && !seller && (
        <>
          {left !== "Expired" && info?.open && <PayButton order={order} info={info} />}
          <p className="text-sm text-muted">
            {left === "Expired" ? "The time to pay has passed. This order closes by itself." : left && `The item is held for you: ${left}.`}
          </p>
          <Button variant="ghost" size="sm" onClick={() => run("abandon", () => abandonOrder(order.id))} loading={busy === "abandon"} className="w-fit">
            Cancel this order
          </Button>
        </>
      )}

      {seller && move && (
        <>
          {move.to === "sent" && order.fulfilment === "ship" && (
            <TextField label="Tracking number or link (optional)" value={tracking} maxLength={200} onChange={(event) => setTracking(event.target.value)} />
          )}
          <Button onClick={() => run("move", () => moveOrder(order.id, move.to, tracking.trim().length >= 3 ? tracking.trim() : null))} loading={busy === "move"} className="sm:w-fit">
            {move.label}
          </Button>
        </>
      )}
      {!seller && order.status === "sent" && (
        <Button onClick={() => run("move", () => moveOrder(order.id, "delivered"))} loading={busy === "move"} className="sm:w-fit">
          {order.fulfilment === "pickup" ? "I've picked it up" : "It arrived"}
        </Button>
      )}
      {!seller && order.status === "delivered" && !order.posted && (
        <Link href={`/community/share?order=${order.id}`} className={clsx(buttonStyles("primary", "md"), "sm:w-fit")}>
          Share it in Community
        </Link>
      )}
      {!cancelling && <FormAlert message={error} />}
      {canCancel && (
        <button type="button" onClick={() => setCancelling(true)} className="w-fit text-sm font-semibold text-muted hover:text-danger">
          {seller ? "Cancel and refund" : "Cancel order"}
        </button>
      )}

      <Dialog open={cancelling} onClose={() => setCancelling(false)} title={seller ? "Cancel and refund this order?" : "Cancel this order?"}>
        <p className="text-[15px] leading-relaxed text-ink/85">
          {seller
            ? `${order.buyerName} gets ${formatPrice(order.payable)}${order.coinsUsed ? ` and ${order.coinsUsed} coins` : ""} back. This can't be undone.`
            : `You get ${formatPrice(order.payable)}${order.coinsUsed ? ` and ${order.coinsUsed} coins` : ""} back. Banks take up to 7 days.`}
        </p>
        <FormAlert message={error} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setCancelling(false)}>
            Keep the order
          </Button>
          <Button onClick={() => run("cancel", () => cancelOrder(order.id))} loading={busy === "cancel"} className="!bg-danger hover:!bg-danger/90">
            {seller ? "Cancel and refund" : "Cancel order"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function Rate({ order }: { order: MyOrder }) {
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setBusy(true);
    setError(null);
    try {
      await reviewBrand(order.id, stars, text.trim() || null);
    } catch (cause) {
      setError(problem(cause));
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="rate-heading" className="flex flex-col gap-3 border-t border-line pt-6">
      <h2 id="rate-heading" className="font-display text-[1.4rem] text-ink-violet">
        How was {order.brandName}?
      </h2>
      <StarPicker value={stars} onChange={setStars} />
      {stars > 0 && (
        <>
          <TextArea label="Anything to add? (optional)" rows={3} maxLength={300} value={text} onChange={(event) => setText(event.target.value)} />
          <FormAlert message={error} />
          <Button onClick={send} loading={busy} loadingLabel="Saving rating" className="sm:w-fit">
            Submit rating
          </Button>
        </>
      )}
    </section>
  );
}

function Details({ order, seller }: { order: MyOrder; seller: boolean }) {
  const router = useRouter();
  const [reporting, setReporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function chat() {
    try {
      router.push(`/shop/chats/${(await openOrderChat(order.id)).id}`);
    } catch (cause) {
      setError(problem(cause));
    }
  }

  return (
    <aside className="flex flex-col gap-5 rounded-[20px] bg-white p-5 ring-1 ring-line sm:p-6">
      <Link href={`/shop/products/${order.product.id}`} className="flex items-center gap-4">
        <ListingPhoto src={order.product.photo} alt="" width={64} ratio={1} className="size-16 shrink-0 rounded-lg" />
        <span className="flex min-w-0 flex-col">
          <span className="line-clamp-2 leading-snug font-semibold text-ink">{order.product.title}</span>
          <span className="text-sm text-muted">{seller ? `For ${order.buyerName}` : order.brandName}</span>
        </span>
      </Link>
      <Lines rows={priceRows(order)} total={{ label: order.status === "awaiting_payment" ? "To pay by UPI" : "Paid by UPI", value: formatPrice(order.payable)! }} />
      {seller && (
        <p className="text-sm text-muted">
          You receive {formatPrice(order.payable - order.commission)} after Zwyp&apos;s {formatPrice(order.commission)} commission.
        </p>
      )}
      {order.address && (
        <address className="text-[15px] leading-relaxed text-ink not-italic">
          <span className="block text-sm text-muted">Deliver to</span>
          {order.address.name}, {order.address.phone}
          <br />
          {order.address.line1}
          {order.address.line2 && `, ${order.address.line2}`}
          <br />
          {order.address.city} {order.address.pincode}
        </address>
      )}
      {order.pickupAddress && (
        <p className="text-[15px] leading-relaxed text-ink">
          <span className="block text-sm text-muted">Pick up from</span>
          {order.pickupAddress}
        </p>
      )}
      <FormAlert message={error} />
      <Button variant="secondary" size="sm" onClick={chat} leading={<Icon name="chat" className="size-[18px]" />}>
        {seller ? "Message the shopper" : "Message the brand"}
      </Button>
      <button type="button" onClick={() => setReporting(true)} className="flex w-fit items-center gap-1.5 text-sm text-muted hover:text-danger">
        <Icon name="flag" className="size-4" />
        Report a problem
      </button>
      <ReportDialog open={reporting} onClose={() => setReporting(false)} targetType="order" targetId={order.id} targetLabel={order.number} />
    </aside>
  );
}
