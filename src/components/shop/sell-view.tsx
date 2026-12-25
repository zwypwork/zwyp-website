"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { useLive } from "@/components/market/hooks";
import { ListingPhoto } from "@/components/market/listing-photo";
import { BackLink, EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { Segmented } from "@/components/market/segmented";
import { StatusPill } from "@/components/market/status-pill";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { setProductStatus, subscribeBrand, subscribeBrandOrders, subscribeOwnProducts, type MyOrder } from "@/lib/firebase/shop";
import { formatPrice } from "@/lib/market/format";
import { useSettings } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Brand, OrderStatus, Product } from "@/types/shop";
import { OrderRow, orderStatus } from "./bits";
import { BrandForm } from "./brand-form";

/** A brand's own side of the Shop: apply first, then orders and products. */
export function SellView() {
  const profile = useProfile();
  const brand = useLive<Brand | null>(profile?.uid ?? null, subscribeBrand, null);
  const settings = useSettings();
  if (brand === undefined || !profile) return <PageLoader label="Loading your shop" />;

  if (!brand) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <PageTitle title="Sell as a brand" tone="rani" narrow note="For small brands selling new things." back={{ href: "/shop", label: "Shop" }} />
        <p className="-mt-4 mb-6 max-w-[60ch] text-[15px] leading-relaxed text-muted">
          Tell us about your brand. We check each one before it can sell. Shoppers pay by UPI, your share goes to your own bank account, and Zwyp keeps{" "}
          {settings.commissionPercent}% of each sale. You handle delivery and returns.
        </p>
        <BrandForm brand={null} contact={null} />
      </div>
    );
  }

  return (
    <>
      <PageTitle title={brand.name} tone="rani" back={{ href: "/shop", label: "Shop" }}>
        <div className="flex flex-wrap gap-2">
          <Link href="/shop/chats" className={buttonStyles("secondary", "sm")}>
            <Icon name="chat" className="size-[18px]" />
            Messages
          </Link>
          <Link href="/shop/sell/details" className={buttonStyles("secondary", "sm")}>
            <Icon name="pencil" className="size-[18px]" />
            Shop details
          </Link>
          {brand.status === "approved" && (
            <Link href="/shop/sell/new" className={buttonStyles("primary", "sm")}>
              <Icon name="plus" className="size-[18px]" />
              Add a product
            </Link>
          )}
        </div>
      </PageTitle>
      <Notice brand={brand} />
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-12">
        <Orders uid={profile.uid} />
        <Products uid={profile.uid} approved={brand.status === "approved"} />
      </div>
    </>
  );
}

function Notice({ brand }: { brand: Brand }) {
  const text =
    brand.status === "pending"
      ? "The Zwyp team is checking your brand. You'll get an alert when it's approved."
      : brand.status === "rejected"
        ? `Your application wasn't approved. ${brand.statusNote ?? ""} Change your shop details to apply again.`
        : brand.status === "suspended"
          ? `Your shop is suspended, so nothing can be bought from it. ${brand.statusNote ?? "Contact the Zwyp team."}`
          : !brand.canSell
            ? "Your brand is approved. Add your products now; people can buy them once the Zwyp team has set up your payments."
            : null;
  return text && <p className="mb-8 rounded-(--radius-field) bg-[#fff0d1] px-4 py-3 text-[15px] text-[#8a4b00]">{text}</p>;
}

const TABS: { id: string; label: string; has: OrderStatus[] }[] = [
  { id: "new", label: "New", has: ["placed"] },
  { id: "packed", label: "Packed", has: ["packed"] },
  { id: "sent", label: "Sent", has: ["sent"] },
  { id: "done", label: "Done", has: ["delivered", "cancelled"] },
];

function Orders({ uid }: { uid: string }) {
  const orders = useLive<MyOrder[]>(uid, subscribeBrandOrders, []);
  const [tab, setTab] = useState("new");
  const shown = orders?.filter((order) => TABS.find((item) => item.id === tab)!.has.includes(order.status));
  return (
    <section aria-labelledby="orders-heading" className="flex flex-col gap-4">
      <h2 id="orders-heading" className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
        Orders
      </h2>
      <Segmented
        label="Orders to show"
        value={tab}
        onChange={setTab}
        className="w-full [&>button]:max-sm:px-2"
        options={TABS.map((item) => {
          const count = orders?.filter((order) => item.has.includes(order.status)).length ?? 0;
          return { id: item.id, label: count && item.id !== "done" ? `${item.label} ${count}` : item.label };
        })}
      />
      {!shown ? (
        <PageLoader label="Loading orders" />
      ) : shown.length === 0 ? (
        <p className="text-[15px] text-muted">{tab === "new" ? "No new orders. You'll get an alert when one comes in." : "Nothing here."}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((order) => (
            <li key={order.id}>
              <OrderRow order={order} seller status={<StatusPill tone={orderStatus(order).tone}>{orderStatus(order).label}</StatusPill>} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Products({ uid, approved }: { uid: string; approved: boolean }) {
  const products = useLive<Product[]>(uid, subscribeOwnProducts, []);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function change(product: Product, status: "active" | "paused" | "removed") {
    if (status === "removed" && !window.confirm(`Delete ${product.title}? Past orders stay.`)) return;
    setBusy(`${product.id}-${status}`);
    setError(null);
    try {
      await setProductStatus(product.id, status);
    } catch (cause) {
      setError(problem(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="products-heading" className="flex flex-col gap-4">
      <h2 id="products-heading" className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
        Products
      </h2>
      <FormAlert message={error} />
      {!products ? (
        <PageLoader label="Loading products" />
      ) : products.length === 0 ? (
        <EmptyState title="No products yet" body={approved ? "Add your first one. It shows in the Shop straight away." : "You can add them once your brand is approved."} />
      ) : (
        <ul className="flex flex-col gap-3">
          {products.map((product) => (
            <li key={product.id} className="flex flex-col gap-3 rounded-xl bg-white p-3 ring-1 ring-line sm:p-4">
              <Link href={`/shop/products/${product.id}`} className="flex items-center gap-4">
                <ListingPhoto src={product.photos[0] ?? null} alt="" width={56} ratio={1} className="size-14 shrink-0 rounded-lg" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold text-ink">{product.title}</span>
                  <span className="text-sm text-muted tabular-nums">
                    {formatPrice(product.price)}, {product.stock} in stock, {product.sold} sold
                  </span>
                </span>
                {product.status === "paused" ? <StatusPill tone="muted">Paused</StatusPill> : product.stock === 0 && <StatusPill tone="marigold">Sold out</StatusPill>}
              </Link>
              <div className="flex flex-wrap gap-2">
                <Link href={`/shop/sell/products/${product.id}`} className={buttonStyles("secondary", "sm")}>
                  Edit
                </Link>
                {product.status === "active" ? (
                  <Button variant="secondary" size="sm" loading={busy === `${product.id}-paused`} onClick={() => change(product, "paused")}>
                    Pause
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" disabled={!approved} loading={busy === `${product.id}-active`} onClick={() => change(product, "active")}>
                    Show in Shop
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="!text-danger hover:!bg-danger/8" loading={busy === `${product.id}-removed`} onClick={() => change(product, "removed")}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
