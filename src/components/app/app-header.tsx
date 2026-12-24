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

type NavItem = { href: string; label: string; icon: IconName };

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
    { href: "/shop", label: "Shop", icon: "bag" },
    { href: "/community", label: "Community", icon: "people" },
    { href: "/coins", label: "Coins", icon: "coin" },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="shell">
        <div className="glass flex h-16 items-center justify-between gap-4 rounded-[14px] pr-3 pl-4 shadow-float ring-1 ring-white/70">
          <Link href="/dashboard" className="flex items-center gap-2.5 rounded-lg" aria-label="Zwyp home">
            <LogoMark className="size-8" />
            <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
          </Link>

          <Suspense fallback={<DesktopNav items={items} pathname="" />}>
            <WithPath render={(pathname) => <DesktopNav items={items} pathname={pathname} />} />
          </Suspense>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <HeaderLink href="/feed" label="Browse items" icon="search" className="lg:hidden" />
            <HeaderLink href="/deals" label="Deals" icon="swap" count={badges.deals} />
            <HeaderLink href="/notifications" label="Alerts" icon="bell" count={badges.alerts} dot />
            <Link href="/listings/new" className={clsx(buttonStyles("primary", "sm"), "mx-1.5 max-xl:hidden")}>
              <Icon name="plus" className="size-[18px]" />
              List an item
            </Link>
            {profile && (
              <Link href="/profile" aria-label="My profile" className="ml-1 rounded-[32%]">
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

/** An icon in the top bar, with how many things are waiting there. */
function HeaderLink({ href, label, icon, count = 0, dot, className }: { href: string; label: string; icon: IconName; count?: number; dot?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={count ? `${label}, ${count} waiting` : label}
      title={label}
      className={clsx("grid size-10 place-items-center rounded-lg text-ink-violet transition-colors hover:bg-mist", className)}
    >
      <span className="relative">
        <Icon name={icon} className="size-[22px]" />
        {dot ? count > 0 && <span className="absolute top-0 right-0 size-2.5 rounded-full bg-danger ring-2 ring-white" /> : <Badge count={count} />}
      </span>
    </Link>
  );
}

/** Reads the URL inside its own Suspense boundary, so pages can still prerender. */
function WithPath({ render }: { render: (pathname: string) => React.ReactNode }) {
  return render(usePathname());
}

function DesktopNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 rounded-xl bg-mist/50 p-1 lg:flex">
      {items.map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={clsx(
              "relative flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-200",
              current ? "text-ink-violet" : "text-muted hover:text-ink-violet",
            )}
          >
            {current && (
              <motion.span
                layoutId="nav-pill"
                className="absolute inset-0 rounded-lg bg-white shadow-press"
                transition={{ type: "spring", stiffness: 480, damping: 38 }}
              />
            )}
            <span className="relative">
              <Icon name={item.icon} className="size-[19px]" />
            </span>
            <span className="relative">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  // Browse sits in the top bar on small screens.
  const row = [items[0], items[2], null, items[3], items[4]];
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-30 lg:hidden"
    >
      <div className="glass mx-auto grid h-16 max-w-md grid-cols-5 items-center rounded-[16px] px-1 shadow-float ring-1 ring-white/70">
        {row.map((item) => {
          if (!item) {
            return (
              <Link
                key="new"
                href="/listings/new"
                aria-label="List an item"
                className="mx-auto grid size-13 -translate-y-3 place-items-center rounded-[12px] bg-violet text-white shadow-lift ring-4 ring-paper transition-transform duration-200 active:scale-95"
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
                "relative mx-1 flex h-13 flex-col items-center justify-center gap-0.5 rounded-[12px] text-[11px] font-semibold transition-colors",
                current ? "text-violet" : "text-muted",
              )}
            >
              {current && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-[12px] bg-mist"
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                />
              )}
              <span className="relative">
                <Icon name={item.icon} className="size-[22px]" />
              </span>
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
