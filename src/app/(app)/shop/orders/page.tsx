import type { Metadata } from "next";
import { OrdersView } from "@/components/shop/orders-view";

export const metadata: Metadata = { title: "My orders" };

export default function Page() {
  return <OrdersView />;
}
