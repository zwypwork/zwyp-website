"use client";

import Link from "next/link";
import { needsNewType } from "@/lib/market/format";
import type { Listing } from "@/types/market";

/** Tells members whose items were only for sale that they need to choose again. */
export function NewTypeNotice({ listings }: { listings: Listing[] }) {
  const items = listings.filter(needsNewType);
  if (items.length === 0) return null;

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-amber-tint p-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold text-ink">Members no longer sell to each other on Zwyp</h2>
        <p className="max-w-[60ch] text-[15px] text-ink/80">
          {items.length === 1 ? "This item was" : "These items were"} only for sale, so nobody can see{" "}
          {items.length === 1 ? "it" : "them"} now. Choose to swap or give away to bring {items.length === 1 ? "it" : "them"} back.
        </p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`/listings/${item.id}/edit`}
              className="swap-tag text-[15px] [--tag-bg:var(--color-card)] hover:[--tag-bg:var(--color-marigold)] hover:[--tag-fg:var(--color-ink-violet)]"
            >
              Choose for {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
