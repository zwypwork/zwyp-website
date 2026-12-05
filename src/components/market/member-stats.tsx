import { summarise } from "@/lib/firebase/ratings";
import type { Listing, Rating } from "@/types/market";
import { RatingStars } from "./rating-stars";

/** Swaps done, items listed and rating, worked out from the member's listings and ratings. */
export function MemberStats({ listings, ratings }: { listings: Listing[]; ratings: Rating[] }) {
  const done = listings.filter((item) => item.status === "swapped" || item.status === "sold").length;
  const listed = listings.filter((item) => item.status !== "draft" && item.status !== "removed").length;
  const { average, count } = summarise(ratings);

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-4 border-y border-line py-4">
      <div>
        <dt className="text-[13px] text-muted">Swaps done</dt>
        <dd className="text-2xl font-semibold tabular-nums text-ink-violet">{done}</dd>
      </div>
      <div>
        <dt className="text-[13px] text-muted">Items listed</dt>
        <dd className="text-2xl font-semibold tabular-nums text-ink-violet">{listed}</dd>
      </div>
      <div>
        <dt className="text-[13px] text-muted">Rating</dt>
        <dd className="flex items-center gap-2">
          {average === null ? (
            <span className="text-2xl font-semibold text-ink-violet">–</span>
          ) : (
            <>
              <span className="text-2xl font-semibold tabular-nums text-ink-violet">{average.toFixed(1)}</span>
              <RatingStars value={average} />
              <span className="text-[13px] text-muted">({count})</span>
            </>
          )}
        </dd>
      </div>
    </dl>
  );
}
