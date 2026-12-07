"use client";

import { clsx } from "clsx";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useMemo } from "react";
import { LogoMark } from "@/components/brand/logo-mark";
import { Icon, type IconName } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { Avatar } from "@/components/ui/avatar";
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

type NavItem = { href: string; label: string; icon: IconName; badge?: number };

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Badge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="absolute -top-1 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-marigold px-1 text-[11px] font-bold text-ink-violet tabular-nums">
      {count > 9 ? "9+" : count}
    </span>
  );
}

/** Top bar for signed-in screens, with a tab bar on small screens. */
export function AppHeader() {
  const profile = useProfile();
  const badges = useBadges();

  const items: NavItem[] = [
    { href: "/dashboard", label: "Home", icon: "home" },
    { href: "/feed", label: "Browse", icon: "search" },
    { href: "/deals", label: "Deals", icon: "swap", badge: badges.deals },
    { href: "/notifications", label: "Alerts", icon: "bell", badge: badges.alerts },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="shell">
        <div className="glass flex h-16 items-center justify-between gap-4 rounded-[22px] pr-3 pl-4 shadow-float ring-1 ring-white/70">
          <Link href="/dashboard" className="flex items-center gap-2.5 rounded-xl" aria-label="Zwyp home">
            <LogoMark className="size-8" />
            <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
          </Link>

          <Suspense fallback={<DesktopNav items={items} pathname="" />}>
            <WithPath render={(pathname) => <DesktopNav items={items} pathname={pathname} />} />
          </Suspense>

          <div className="flex items-center gap-3">
            <Link href="/listings/new" className={clsx(buttonStyles("primary", "sm"), "max-lg:hidden")}>
              <Icon name="plus" className="size-[18px]" />
              List an item
            </Link>
            {profile && (
              <Link href="/profile" aria-label="My profile" className="rounded-[32%]">
                <Avatar name={profile.displayName} src={profile.photoUrl} size={38} />
              </Link>
            )}
          </div>
        </div>
        </div>
      </header>

      <Suspense fallback={<MobileNav items={items} pathname="" />}>
        <WithPath render={(pathname) => <MobileNav items={items} pathname={pathname} />} />
      </Suspense>
    </>
  );
}

/** Reads the URL inside its own Suspense boundary, so pages can still prerender. */
function WithPath({ render }: { render: (pathname: string) => React.ReactNode }) {
  return render(usePathname());
}

function DesktopNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 rounded-2xl bg-mist/50 p-1 lg:flex">
      {items.map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={clsx(
              "relative flex h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors duration-200",
              current ? "text-ink-violet" : "text-muted hover:text-ink-violet",
            )}
          >
            {current && (
              <motion.span
                layoutId="nav-pill"
                className="absolute inset-0 rounded-xl bg-white shadow-press"
                transition={{ type: "spring", stiffness: 480, damping: 38 }}
              />
            )}
            <span className="relative">
              <Icon name={item.icon} className="size-[19px]" />
              <Badge count={item.badge} />
            </span>
            <span className="relative">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const row = [items[0], items[1], null, items[2], items[3]];
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-30 lg:hidden"
    >
      <div className="glass mx-auto grid h-16 max-w-md grid-cols-5 items-center rounded-[24px] px-1 shadow-float ring-1 ring-white/70">
        {row.map((item) => {
          if (!item) {
            return (
              <Link
                key="new"
                href="/listings/new"
                aria-label="List an item"
                className="mx-auto grid size-13 -translate-y-3 place-items-center rounded-[18px] bg-violet text-white shadow-lift ring-4 ring-paper transition-transform duration-200 active:scale-95"
              >
                <Icon name="plus" className="size-6" strokeWidth={2.2} />
              </Link>
            );
          }
          const current = isCurrent(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={clsx(
                "relative mx-1 flex h-13 flex-col items-center justify-center gap-0.5 rounded-[18px] text-[11px] font-semibold transition-colors",
                current ? "text-violet" : "text-muted",
              )}
            >
              {current && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-[18px] bg-mist"
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                />
              )}
              <span className="relative">
                <Icon name={item.icon} className="size-[22px]" />
                <Badge count={item.badge} />
              </span>
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
