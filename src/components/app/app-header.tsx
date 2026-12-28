"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useMemo } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { Icon, type IconName } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { Avatar } from "@/components/ui/avatar";
import { LookMenu } from "./look-menu";
import { TabBar, TopNav, type Tab } from "./tab-bar";
import { needsMe } from "@/lib/market/deal-actions";
import { useDeals, useNotifications } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";

function useBadges() {
  const deals = useDeals();
  const notifications = useNotifications();
  const profile = useProfile();
  return useMemo(
    () => ({
      deals: profile && deals ? deals.filter((deal) => needsMe(deal, profile.uid)).length : 0,
      alerts: notifications ? notifications.filter((item) => !item.read).length : 0,
    }),
    [deals, notifications, profile],
  );
}

function Badge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="absolute -top-1 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-marigold px-1 text-[11px] font-bold text-heading tabular-nums">
      {count > 9 ? "9+" : count}
    </span>
  );
}

const BROWSE: Tab = { href: "/feed", label: "Browse", icon: "tag", tone: "violet" };
const DASHBOARD: Tab = { href: "/dashboard", label: "Dashboard", icon: "grid", tone: "ink" };
const SHOP: Tab = { href: "/shop", label: "Shop", icon: "bag", tone: "rani" };
const COMMUNITY: Tab = { href: "/community", label: "Community", icon: "people", tone: "sky" };
const COINS: Tab = { href: "/coins", label: "Coins", icon: "coin", tone: "marigold" };

/** Top bar for signed-in screens, with a tab bar on small screens. */
export function AppHeader() {
  const profile = useProfile();
  const badges = useBadges();

  return (
    <>
      <header className="sticky top-0 z-30 bg-card pt-[env(safe-area-inset-top)]">
        <div className="shell flex h-15 items-center justify-between gap-1 sm:gap-4 lg:h-16">
          <Wordmark inBar href="/feed" className="text-heading" />
          <TopNav tabs={[BROWSE, DASHBOARD, SHOP, COMMUNITY, COINS]} />
          <div className="-mr-1 flex items-center sm:gap-1">
            <HeaderLink href="/coins" label="Coins" icon="coin" className="lg:hidden" />
            <HeaderLink href="/deals" label="Deals" icon="swap" count={badges.deals} />
            <HeaderLink href="/notifications" label="Alerts" icon="bell" count={badges.alerts} dot />
            <LookMenu />
            <Link href="/listings/new" className={clsx(buttonStyles("primary", "sm"), "mx-3 max-lg:!hidden")}>
              <Icon name="plus" className="size-5" strokeWidth={2.2} />
              <span className="sr-only xl:not-sr-only">List an item</span>
            </Link>
            {profile && (
              <Link href="/profile" aria-label="My profile" className="ml-1 rounded-[32%]">
                <Avatar name={profile.displayName} src={profile.photoUrl} size={38} />
              </Link>
            )}
          </div>
        </div>
      </header>
      <TabBar tabs={[BROWSE, DASHBOARD, SHOP, COMMUNITY]} action={{ href: "/listings/new", label: "List an item" }} />
    </>
  );
}

/** An icon in the top bar, with how many things are waiting there. */
function HeaderLink({ href, label, icon, count = 0, dot, className }: { href: string; label: string; icon: IconName; count?: number; dot?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={count ? `${label}, ${count} waiting` : label}
      title={label}
      className={clsx("header-icon", className)}
    >
      <span className="relative">
        <Icon name={icon} className="size-6" />
        {dot ? count > 0 && <span className="absolute top-0 right-0 size-2.5 rounded-full bg-brick ring-2 ring-card" /> : <Badge count={count} />}
      </span>
    </Link>
  );
}
