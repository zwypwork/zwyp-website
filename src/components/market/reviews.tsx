import { timeAgo } from "@/lib/market/format";
import type { Rating } from "@/types/market";
import { RatingStars } from "./rating-stars";

/** Reviews a member has received; ratings without text are counted, not listed. */
export function Reviews({ ratings }: { ratings: Rating[] }) {
  const written = ratings.filter((rating) => rating.review);
  if (written.length === 0) {
    return <p className="text-[15px] text-muted">{ratings.length ? "No written reviews yet." : "No ratings yet."}</p>;
  }
  return (
    <ul className="flex flex-col divide-y divide-line">
      {written.slice(0, 12).map((rating) => (
        <li key={rating.id} className="flex flex-col gap-1.5 py-4 first:pt-0">
          <div className="flex items-center gap-3">
            <RatingStars value={rating.stars} />
            <span className="text-sm font-semibold text-ink">{rating.raterName}</span>
            <span className="text-[13px] text-muted">{timeAgo(rating.createdAt)}</span>
          </div>
          <p className="max-w-[60ch] text-pretty text-[15px] leading-relaxed text-ink/85">{rating.review}</p>
        </li>
      ))}
    </ul>
  );
}
