import type { Metadata } from "next";
import { Suspense } from "react";
import { DealComposer } from "@/components/market/deal-composer";
import { PageLoader } from "@/components/market/page-bits";

export const metadata: Metadata = { title: "Offer a swap" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <DealComposer params={params} kind="swap" />
    </Suspense>
  );
}
