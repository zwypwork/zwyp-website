import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { ScratchView } from "@/components/coins/scratch-view";

export const metadata: Metadata = { title: "Scratch card" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ScratchView params={params} />
    </Suspense>
  );
}
