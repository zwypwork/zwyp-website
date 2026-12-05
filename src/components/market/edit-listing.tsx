"use client";

import { use } from "react";
import { useProfile } from "@/stores/session-store";
import { useListing } from "./hooks";
import { ListingForm } from "./listing-form";
import { BackLink, EmptyState, PageLoader, PageTitle } from "./page-bits";

export function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listing = useListing(id);
  const profile = useProfile();

  if (listing === undefined || !profile) return <PageLoader />;
  if (!listing || listing.ownerId !== profile.uid || listing.status === "removed") {
    return <EmptyState title="You can't edit this listing" body="It may have been removed, or it belongs to someone else." />;
  }
  return (
    <>
      <BackLink href={`/listings/${id}`} label="Back to listing" />
      <PageTitle title="Edit listing" />
      <ListingForm listing={listing} />
    </>
  );
}
