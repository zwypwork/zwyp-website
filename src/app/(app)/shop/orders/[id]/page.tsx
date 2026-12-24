import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { OrderView } from "@/components/shop/order-view";

export const metadata: Metadata = { title: "Order" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <OrderView params={params} />
    </Suspense>
  );
}
