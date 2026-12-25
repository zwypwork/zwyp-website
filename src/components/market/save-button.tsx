"use client";

import { clsx } from "clsx";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { setSaved } from "@/lib/firebase/activity";
import { useSaves } from "@/stores/market-store";

/** Keeps an item for later. It changes at once and goes back if the server refuses. */
export function SaveButton({ listingId, className }: { listingId: string; className?: string }) {
  const saves = useSaves();
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  if (!saves) return null;
  const saved = wanted ?? saves.has(listingId);

  async function toggle() {
    setWanted(!saved);
    setFailed(false);
    try {
      await setSaved(listingId, !saved);
    } catch (error) {
      console.warn("Not saved", error);
      setFailed(true);
    } finally {
      setWanted(null);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={wanted !== null}
      aria-pressed={saved}
      className={clsx(
        "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-[15px] font-semibold ring-1 ring-inset transition-colors",
        saved ? "bg-mist text-violet ring-lilac" : "bg-white text-ink ring-line hover:ring-lilac",
        className,
      )}
    >
      <Icon name="bookmark" className={clsx("size-[18px]", saved && "[&_path]:fill-current")} />
      {failed ? "Try again" : saved ? "Saved" : "Save"}
    </button>
  );
}
