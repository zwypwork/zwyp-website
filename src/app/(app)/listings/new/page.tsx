import type { Metadata } from "next";
import { ListingForm } from "@/components/market/listing-form";
import { BackLink, PageTitle } from "@/components/market/page-bits";

export const metadata: Metadata = { title: "List an item" };

export default function NewListingPage() {
  return (
    <>
      <BackLink href="/dashboard" label="Back to home" />
      <PageTitle title="List an item" />
      <ListingForm />
    </>
  );
}
