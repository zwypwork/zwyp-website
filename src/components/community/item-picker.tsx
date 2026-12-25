"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { ListingPhoto } from "@/components/market/listing-photo";
import { askingFor, isLive } from "@/lib/market/format";
import { useMyListings } from "@/stores/market-store";

type ItemPickerProps = {
  label: string;
  max: number;
  chosen: string[];
  onChange: (ids: string[]) => void;
};

/** Your own live items, to put in a post or comment. */
export function ItemPicker({ label, max, chosen, onChange }: ItemPickerProps) {
  const items = useMyListings()?.filter(isLive);
  const full = chosen.length >= max;

  function toggle(id: string) {
    if (chosen.includes(id)) onChange(chosen.filter((other) => other !== id));
    else onChange(max === 1 ? [id] : [...chosen, id]);
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-ink">{label}</legend>
      {!items ? (
        <p className="text-sm text-muted">Loading your items</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted">
          You have nothing listed right now.{" "}
          <Link href="/listings/new" className="font-semibold text-violet hover:underline">
            List an item
          </Link>{" "}
          first, then add it here.
        </p>
      ) : (
        <div className="-m-1 flex max-h-72 flex-col gap-2 overflow-y-auto p-1">
          {items.map((item) => {
            const on = chosen.includes(item.id);
            const off = !on && full && max > 1;
            return (
              <label
                key={item.id}
                className={clsx(
                  "flex items-center gap-3 rounded-xl p-2.5 ring-inset focus-within:outline-2 focus-within:outline-spark",
                  on ? "bg-mist ring-2 ring-violet" : "bg-white ring-1 ring-line",
                  off ? "opacity-50" : "cursor-pointer hover:ring-lilac",
                )}
              >
                <input type="checkbox" checked={on} disabled={off} onChange={() => toggle(item.id)} className="size-4 shrink-0 accent-violet" />
                <ListingPhoto src={item.photos[0] ?? null} alt="" width={48} ratio={1} className="size-12 shrink-0 rounded-lg" />
                <span className="flex min-w-0 flex-col leading-snug">
                  <span className="truncate font-semibold text-ink">{item.title}</span>
                  <span className="truncate text-sm text-muted">{askingFor(item)}</span>
                </span>
              </label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}
