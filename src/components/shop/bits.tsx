"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
import { ListingPhoto } from "@/components/market/listing-photo";
import { type PillTone } from "@/components/market/status-pill";
import { formatPrice } from "@/lib/market/format";
import type { MyOrder } from "@/lib/firebase/shop";
import type { Order, Product } from "@/types/shop";

/** What an order's state is called. "Sent" depends on how the shopper gets it. */
export function orderStatus(order: Pick<Order, "status" | "fulfilment" | "refund" | "cancelledBy">): { label: string; tone: PillTone } {
  switch (order.status) {
    case "awaiting_payment":
      return { label: "Not paid yet", tone: "marigold" };
    case "placed":
      return { label: "New", tone: "marigold" };
    case "packed":
      return { label: "Packed", tone: "violet" };
    case "sent":
      return { label: order.fulfilment === "pickup" ? "Ready to pick up" : "On its way", tone: "violet" };
    case "delivered":
      return { label: order.fulfilment === "pickup" ? "Picked up" : "Delivered", tone: "success" };
    case "cancelled":
      return { label: order.refund === "done" ? "Refunded" : order.refund === "due" ? "Refund on its way" : "Cancelled", tone: "muted" };
  }
}

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const off = Math.floor((product.price * product.coinPercent) / 100);
  return (
    <Link href={`/shop/products/${product.id}`} className="group flex h-full flex-col gap-3">
      <span className="relative overflow-hidden rounded-[16px] bg-mist">
        <ListingPhoto src={product.photos[0] ?? null} alt={product.title} width={300} ratio={1} priority={priority} className="w-full" />
        {product.stock === 0 && <span className="chip absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-1 text-xs font-bold text-ink">Sold out</span>}
      </span>
      <span className="flex flex-col gap-0.5 px-1">
        <span className="line-clamp-2 leading-snug font-semibold text-ink group-hover:text-violet">{product.title}</span>
        <span className="truncate text-sm text-muted">{product.brandName}</span>
        <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold text-ink-violet tabular-nums">{formatPrice(product.price)}</span>
          {off > 0 && <span className="text-[13px] text-[#8a5a00]">{formatPrice(off)} off with coins</span>}
        </span>
      </span>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} priority={index < 4} />
        </li>
      ))}
    </ul>
  );
}

/** One order in a list, for the shopper or the brand. */
export function OrderRow({ order, seller, status }: { order: MyOrder; seller?: boolean; status: ReactNode }) {
  return (
    <Link href={`/shop/orders/${order.id}`} className="flex items-center gap-4 rounded-xl bg-white p-3 ring-1 ring-line transition-shadow hover:ring-lilac sm:p-4">
      <ListingPhoto src={order.product.photo} alt="" width={64} ratio={1} className="size-16 shrink-0 rounded-lg" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-semibold text-ink">
          {order.product.title}
          {order.quantity > 1 && ` × ${order.quantity}`}
        </span>
        <span className="truncate text-sm text-muted">
          {order.number}, {seller ? `for ${order.buyerName}` : `from ${order.brandName}`}
        </span>
      </span>
      {status}
    </Link>
  );
}

/** Price lines, from the item price to what is paid. */
export function Lines({ rows, total }: { rows: { label: string; value: string }[]; total: { label: string; value: string } }) {
  return (
    <dl className="flex flex-col gap-2 text-[15px]">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-4">
          <dt className="text-muted">{row.label}</dt>
          <dd className="text-ink tabular-nums">{row.value}</dd>
        </div>
      ))}
      <div className="mt-1 flex justify-between gap-4 border-t border-line pt-3 font-semibold text-ink">
        <dt>{total.label}</dt>
        <dd className="text-lg tabular-nums">{total.value}</dd>
      </div>
    </dl>
  );
}

export const priceRows = (order: Pick<Order, "itemTotal" | "quantity" | "coinsUsed" | "coinValue" | "shippingFee" | "fulfilment">) => [
  { label: order.quantity > 1 ? `Items (${order.quantity})` : "Item", value: formatPrice(order.itemTotal)! },
  ...(order.coinsUsed ? [{ label: `${order.coinsUsed} coins`, value: `−${formatPrice(order.coinValue)}` }] : []),
  { label: order.fulfilment === "pickup" ? "Pickup" : "Delivery", value: order.shippingFee ? formatPrice(order.shippingFee)! : "Free" },
];

export function TextArea({ label, error, hint, className, ...rest }: ComponentProps<"textarea"> & { label: ReactNode; error?: string; hint?: string }) {
  const id = useId();
  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        className={clsx(
          "rounded-(--radius-field) bg-white px-4 py-3 text-[15px] text-ink ring-1 ring-inset outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-spark",
          error ? "ring-danger/60" : "ring-line hover:ring-lilac",
        )}
        {...rest}
      />
      {(error || hint) && <p className={clsx("text-[13px]", error ? "text-danger" : "text-muted")}>{error ?? hint}</p>}
    </div>
  );
}

export function StarPicker({ value, onChange }: { value: number; onChange: (stars: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Stars" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          onClick={() => onChange(star)}
          className={clsx("grid size-11 place-items-center rounded-lg transition-colors hover:bg-mist", star <= value ? "text-marigold [&_path]:fill-current" : "text-lilac")}
        >
          <Icon name="star" className="size-8" />
        </button>
      ))}
    </div>
  );
}
