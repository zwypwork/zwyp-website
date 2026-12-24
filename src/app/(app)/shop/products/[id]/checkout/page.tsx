import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { CheckoutView } from "@/components/shop/checkout-view";

export const metadata: Metadata = { title: "Checkout" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <CheckoutView params={params} />
    </Suspense>
  );
}
