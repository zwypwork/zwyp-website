"use client";

import { clsx } from "clsx";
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
      <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/dashboard" className="flex items-center gap-2.5 rounded-xl" aria-label="Zwyp home">
            <LogoMark className="size-8" />
            <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
          </Link>

          <Suspense fallback={<DesktopNav items={items} pathname="" />}>
            <WithPath render={(pathname) => <DesktopNav items={items} pathname={pathname} />} />
          </Suspense>

          <div className="flex items-center gap-3">
            <Link href="/listings/new" className={clsx(buttonStyles("primary", "sm"), "max-sm:hidden")}>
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
    <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
      {items.map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={clsx(
              "flex h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors",
              current ? "bg-mist text-ink-violet" : "text-muted hover:bg-mist/60 hover:text-ink-violet",
            )}
          >
            <span className="relative">
              <Icon name={item.icon} className="size-[19px]" />
              <Badge count={item.badge} />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center">
        {[items[0], items[1], { href: "/listings/new", label: "List", icon: "plus" as IconName }, items[2], items[3]].map((item) => {
          const current = isCurrent(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={clsx(
                "flex flex-col items-center gap-1 text-[11px] font-semibold",
                current ? "text-violet" : "text-muted",
              )}
            >
              <span className="relative">
                <Icon name={item.icon} className="size-[22px]" />
                <Badge count={item.badge} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
