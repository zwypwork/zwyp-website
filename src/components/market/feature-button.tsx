"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { buttonStyles, type ButtonSize } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { featureListing } from "@/lib/firebase/coins";
import { useSettings, useWallet } from "@/stores/market-store";
import type { Listing } from "@/types/market";
import { Dialog } from "./dialog";

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

/** Spends coins to show the item first on Browse. */
export function FeatureButton({ listing, now, size = "sm" }: { listing: Listing; now: number; size?: ButtonSize }) {
  const { featurePrice, featureDays } = useSettings();
  const wallet = useWallet();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const featured = listing.featuredUntil !== null && listing.featuredUntil.getTime() > now;
  const available = wallet?.available ?? 0;
  const short = featurePrice - available;

  async function feature() {
    setBusy(true);
    setError(null);
    try {
      await featureListing(listing.id);
      setOpen(false);
    } catch (cause) {
      setError(problem(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="secondary" size={size} onClick={() => setOpen(true)} leading={<Icon name="sparkle" className="size-[18px]" />}>
        {featured ? `Featured until ${day.format(listing.featuredUntil!)}` : "Feature this listing"}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={featured ? "Feature it for longer?" : "Feature this listing?"}>
        <p className="text-[15px] leading-relaxed text-ink/85">
          {listing.title} shows before other items on Browse for {featureDays} {featured ? "more " : ""}days.
        </p>
        <dl className="grid grid-cols-2 gap-4 rounded-xl bg-white p-4 ring-1 ring-line">
          <div>
            <dt className="text-sm text-muted">Costs</dt>
            <dd className="text-lg font-semibold text-ink tabular-nums">{featurePrice} coins</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">You have</dt>
            <dd className="text-lg font-semibold text-ink tabular-nums">{available} coins</dd>
          </div>
        </dl>
        <FormAlert message={error} />
        {short > 0 ? (
          <>
            <p className="text-[15px] text-muted">You need {short} more. Each swap you finish earns a scratch card.</p>
            <Link href="/coins" className={buttonStyles("secondary", "md")}>
              See my coins
            </Link>
          </>
        ) : (
          <Button onClick={feature} loading={busy} loadingLabel="Featuring">
            Use {featurePrice} coins
          </Button>
        )}
      </Dialog>
    </>
  );
}
