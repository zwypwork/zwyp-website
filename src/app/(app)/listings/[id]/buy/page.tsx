import type { Metadata } from "next";
import { Suspense } from "react";
import { DealComposer } from "@/components/market/deal-composer";
import { PageLoader } from "@/components/market/page-bits";
import { RequireSetup } from "@/components/session/require-setup";

export const metadata: Metadata = { title: "Buy now" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <RequireSetup>
        <DealComposer params={params} kind="buy" />
      </RequireSetup>
    </Suspense>
  );
}
