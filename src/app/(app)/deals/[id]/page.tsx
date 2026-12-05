import type { Metadata } from "next";
import { Suspense } from "react";
import { DealView } from "@/components/market/deal-view";
import { PageLoader } from "@/components/market/page-bits";

export const metadata: Metadata = { title: "Deal" };

export default function DealPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <DealView params={params} />
    </Suspense>
  );
}
