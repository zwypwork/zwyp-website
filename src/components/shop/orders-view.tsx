"use client";

import Link from "next/link";
import { useLive } from "@/components/market/hooks";
import { BackLink, EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { StatusPill } from "@/components/market/status-pill";
import { buttonStyles } from "@/components/ui/button-styles";
import { subscribeMyOrders, type MyOrder } from "@/lib/firebase/shop";
import { useProfile } from "@/stores/session-store";
import { OrderRow, orderStatus } from "./bits";

export function OrdersView() {
  const orders = useLive<MyOrder[]>(useProfile()?.uid ?? null, subscribeMyOrders, []);
  if (!orders) return <PageLoader label="Loading your orders" />;
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="My orders" tone="rani" narrow back={{ href: "/shop", label: "Shop" }} />
      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          body="What you buy in the Shop shows here, with where it is."
          action={
            <Link href="/shop" className={buttonStyles("primary", "sm")}>
              Go to the Shop
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => {
            const { label, tone } = orderStatus(order);
            return (
              <li key={order.id}>
                <OrderRow order={order} status={<StatusPill tone={tone}>{order.status === "placed" ? "Placed" : label}</StatusPill>} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
