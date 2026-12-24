import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { StatsView } from "@/components/market/stats-view";

export const metadata: Metadata = { title: "Views and saves" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <StatsView params={params} />
    </Suspense>
  );
}
