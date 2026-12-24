import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { ProductView } from "@/components/shop/product-view";

export const metadata: Metadata = { title: "Product" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ProductView params={params} />
    </Suspense>
  );
}
