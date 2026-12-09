import type { Metadata } from "next";
import { Suspense } from "react";
import { EditListing } from "@/components/market/edit-listing";
import { PageLoader } from "@/components/market/page-bits";
import { RequireSetup } from "@/components/session/require-setup";

export const metadata: Metadata = { title: "Edit listing" };

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <RequireSetup>
        <EditListing params={params} />
      </RequireSetup>
    </Suspense>
  );
}
