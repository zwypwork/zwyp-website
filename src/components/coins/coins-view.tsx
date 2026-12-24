"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/icons/icon";
import { useLive, useNow } from "@/components/market/hooks";
import { PageLoader, PageTitle } from "@/components/market/page-bits";
import { subscribeLedger, syncCoins } from "@/lib/firebase/coins";
import { useSettings, useWallet } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { CoinEntry } from "@/types/coins";
import { CardLink, cardReady, useScratchCards } from "./swap-card";

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

/** The member's coins: what they have, how to use them, and every change. */
export function CoinsView() {
  const profile = useProfile();
  const uid = profile?.uid ?? null;
  const wallet = useWallet();
  const settings = useSettings();
  const cards = useScratchCards();
  const entries = useLive<CoinEntry[]>(uid, subscribeLedger, []);
  const now = useNow();

  // Frees coins whose wait is over and expires old ones, so the total is right.
  useEffect(() => {
    if (uid) syncCoins().catch((error) => console.warn("Coins not refreshed", error));
  }, [uid]);

  if (!profile || !wallet) return <PageLoader label="Loading your coins" />;
  const ready = (cards ?? []).filter((card) => cardReady(card, now));

  return (
    <>
      <PageTitle title="Zwyp Coins" />
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
        <div className="flex flex-col gap-6">
          <section aria-label="Your coins" className="rounded-[20px] bg-ink-violet p-6 text-white shadow-lift sm:p-7">
            <dl className="grid grid-cols-[1.4fr_1fr] items-end gap-6">
              <div>
                <dt className="text-[15px] text-white/75">Available</dt>
                <dd className="font-display text-[3.4rem] leading-none tabular-nums">{wallet.available}</dd>
              </div>
              <div>
                <dt className="text-[15px] text-white/75">Pending</dt>
                <dd className="font-display text-[2rem] leading-none tabular-nums">{wallet.pending}</dd>
              </div>
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-white/75">
              {wallet.expiring
                ? `${wallet.expiring.amount} coins expire on ${day.format(wallet.expiring.at)}. The oldest are used first.`
                : `Coins can be used ${settings.pendingHours} hours after you win them, for ${settings.coinDays} days.`}
            </p>
          </section>

          {ready.map((card) => (
            <CardLink key={card.id} card={card} />
          ))}

          <section aria-labelledby="use-heading" className="flex flex-col gap-3">
            <h2 id="use-heading" className="font-display text-[1.5rem] text-ink-violet">
              Use your coins
            </h2>
            <Way href="/shop" icon="bag" title="Pay less in the Shop" body={`${settings.coinsPerRupee} coins take ₹1 off, up to ${settings.maxCoinPercent}% of the price.`} />
            <Way href="/profile" icon="sparkle" title="Feature a listing" body={`${settings.featurePrice} coins show your item first on Browse for ${settings.featureDays} days.`} />
          </section>

          <section aria-labelledby="earn-heading" className="flex flex-col gap-2 text-[15px] leading-relaxed text-muted">
            <h2 id="earn-heading" className="font-display text-[1.5rem] text-ink-violet">
              Earn more
            </h2>
            <p>
              When you and another member both confirm a swap, you each get a scratch card worth {settings.scratchMin} to {settings.scratchMax} coins.
              {settings.firstSwapBonus > 0 && ` Your first one comes with ${settings.firstSwapBonus} extra.`}
            </p>
            <p>
              Up to {settings.rewardsPerDay} swaps a day count, and one every {settings.samePairDays} days with the same person. Coins can&apos;t be sent to
              others or turned into money.
            </p>
          </section>
        </div>

        <section aria-labelledby="history-heading" className="surface flex flex-col gap-3 rounded-[18px] p-5 ring-1 ring-white sm:p-7">
          <h2 id="history-heading" className="font-display text-[1.5rem] text-ink-violet">
            History
          </h2>
          {entries === undefined ? (
            <PageLoader label="Loading history" />
          ) : !entries?.length ? (
            <p className="text-[15px] text-muted">Nothing yet. Finish a swap to win your first coins.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {entries.map((entry) => (
                <li key={entry.id} className="flex items-baseline gap-4 py-3">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold text-ink">{entry.label}</span>
                    <span className="text-[13px] text-muted">
                      {entry.createdAt && day.format(entry.createdAt)}
                      {entry.state === "pending" && entry.availableAt && entry.availableAt.getTime() > now && `, ready ${day.format(entry.availableAt)}`}
                    </span>
                  </span>
                  <span className={entry.amount > 0 ? "font-semibold text-success tabular-nums" : "font-semibold text-ink tabular-nums"}>
                    {entry.amount > 0 ? `+${entry.amount}` : `−${-entry.amount}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Way({ href, icon, title, body }: { href: string; icon: "bag" | "sparkle"; title: string; body: string }) {
  return (
    <Link href={href} className="flex items-center gap-4 rounded-xl bg-white p-4 ring-1 ring-line transition-shadow hover:ring-lilac">
      <Icon name={icon} className="size-6 text-violet" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-ink">{title}</span>
        <span className="text-sm text-muted">{body}</span>
      </span>
      <Icon name="chevronRight" className="text-muted" />
    </Link>
  );
}
