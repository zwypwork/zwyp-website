import type { Metadata } from "next";
import { ListingForm } from "@/components/market/listing-form";
import { BackLink, PageTitle } from "@/components/market/page-bits";
import { RequireSetup } from "@/components/session/require-setup";

export const metadata: Metadata = { title: "List an item" };

export default function NewListingPage() {
  return (
    <RequireSetup>
      <BackLink href="/dashboard" label="Back to home" />
      <PageTitle title="List an item" />
      <ListingForm />
    </RequireSetup>
  );
}
