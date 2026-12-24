import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { BrandView } from "@/components/shop/brand-view";

export const metadata: Metadata = { title: "Brand" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <BrandView params={params} />
    </Suspense>
  );
}
