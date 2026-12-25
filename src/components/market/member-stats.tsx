import { Icon } from "@/components/icons/icon";
import { Stubs } from "@/components/ui/stubs";
import { summarise } from "@/lib/firebase/ratings";
import type { Listing, Rating } from "@/types/market";

/** Deals done, items listed and rating, worked out from the member's listings and ratings. */
export function MemberStats({ listings, ratings }: { listings: Listing[]; ratings: Rating[] }) {
  const done = listings.filter((item) => ["swapped", "given", "sold"].includes(item.status)).length;
  const listed = listings.filter((item) => item.status !== "draft" && item.status !== "removed").length;
  const { average, count } = summarise(ratings);

  return (
    <Stubs
      label="So far"
      items={[
        { label: "Deals done", value: done },
        { label: "Items listed", value: listed },
        { label: count === 1 ? "From 1 rating" : count ? `From ${count} ratings` : "No ratings yet", value: average === null ? "–" : <span className="flex items-center gap-1.5">{average.toFixed(1)}<Icon name="star" className="size-[0.8em] text-marigold [&_path]:fill-current" /></span> },
      ]}
    />
  );
}
