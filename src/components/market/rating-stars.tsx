import { clsx } from "clsx";
import { Icon } from "@/components/icons/icon";

/** Five stars, filled up to `value` (rounded to the nearest half is not needed at this size). */
export function RatingStars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= Math.round(value) ? "text-marigold [&_path]:fill-current" : "text-lilac"}>
          <Icon name="star" className="size-4" />
        </span>
      ))}
    </span>
  );
}
