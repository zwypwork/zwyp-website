import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { ResponsesView } from "@/components/market/responses-view";

export const metadata: Metadata = { title: "Responses" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ResponsesView params={params} />
    </Suspense>
  );
}
