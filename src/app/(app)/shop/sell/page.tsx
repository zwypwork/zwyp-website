import type { Metadata } from "next";
import { SellView } from "@/components/shop/sell-view";

export const metadata: Metadata = { title: "My shop" };

export default function Page() {
  return <SellView />;
}
