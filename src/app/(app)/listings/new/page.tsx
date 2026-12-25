import type { Metadata } from "next";
import { ListingForm } from "@/components/market/listing-form";
import { BackLink, PageTitle } from "@/components/market/page-bits";
import { RequireSetup } from "@/components/session/require-setup";

export const metadata: Metadata = { title: "List an item" };

export default function NewListingPage() {
  return (
    <RequireSetup>
      <PageTitle title="List an item" tone="violet" note="Good photos and a clear want bring better offers." back={{ href: "/dashboard", label: "Home" }} />
      <ListingForm />
    </RequireSetup>
  );
}
