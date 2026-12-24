import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { EditProductView } from "@/components/shop/product-form";

export const metadata: Metadata = { title: "Edit product" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <EditProductView params={params} />
    </Suspense>
  );
}
