import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingDetail } from "@/components/market/listing-detail";
import { PageLoader } from "@/components/market/page-bits";

export const metadata: Metadata = { title: "Listing" };

export default function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ListingDetail params={params} />
    </Suspense>
  );
}
