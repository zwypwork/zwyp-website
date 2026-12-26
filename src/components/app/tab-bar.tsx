"use client";

import { clsx } from "clsx";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { toneClass, type Tone } from "@/components/brand/stall";
import { Icon, type IconName } from "@/components/icons/icon";

export type Tab = { href: string; label: string; icon: IconName; tone: Tone };

const isCurrent = (pathname: string, href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

/** The phone tab bar: two tabs, the big round button in its scoop, two more tabs. */
export function TabBar({ tabs, action }: { tabs: [Tab, Tab, Tab, Tab]; action: { href: string; label: string } }) {
  return (
    <Suspense fallback={<Bar tabs={tabs} action={action} pathname="" />}>
      <WithPath render={(pathname) => <Bar tabs={tabs} action={action} pathname={pathname} />} />
    </Suspense>
  );
}

/** The same sections across the top on wide screens. */
export function TopNav({ tabs }: { tabs: Tab[] }) {
  return (
    <Suspense fallback={<Row tabs={tabs} pathname="" />}>
      <WithPath render={(pathname) => <Row tabs={tabs} pathname={pathname} />} />
    </Suspense>
  );
}

/** Reads the URL inside its own Suspense boundary, so pages can still prerender. */
function WithPath({ render }: { render: (pathname: string) => React.ReactNode }) {
  return render(usePathname());
}

function Row({ tabs, pathname }: { tabs: Tab[]; pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden h-full items-stretch gap-1 lg:flex">
      {tabs.map((tab) => {
        const current = isCurrent(pathname, tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={current ? "page" : undefined}
            className={clsx(
              "group relative flex items-center gap-2 px-3.5 text-[15px] font-semibold transition-colors duration-200",
              toneClass(tab.tone),
              current ? "text-ink-violet" : "text-muted hover:text-ink-violet",
            )}
          >
            <Icon name={tab.icon} filled={current} className="size-5 transition-transform duration-300 ease-(--ease-out-soft) group-hover:-translate-y-0.5" />
            {tab.label}
            {current && (
              <motion.span
                layoutId="nav-mark"
                className="absolute inset-x-2 bottom-0 h-1.5 rounded-t-full bg-(--stall)"
                transition={{ type: "spring", stiffness: 460, damping: 36 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function Bar({ tabs, action, pathname }: { tabs: Tab[]; action: { href: string; label: string }; pathname: string }) {
  const tab = (item: Tab) => {
    const current = isCurrent(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={current ? "page" : undefined}
        className={clsx("flex min-w-0 flex-col items-center gap-0.5 pt-2 text-[12px] font-semibold max-[359px]:text-[10.5px]", toneClass(item.tone), current ? "text-ink-violet" : "text-muted")}
      >
        <span className="relative grid h-8 w-13 place-items-center active:scale-90 transition-transform duration-150">
          {current && (
            <motion.span
              layoutId="tab-mark"
              className="absolute inset-0 rounded-[11px] bg-(--stall)"
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
            />
          )}
          <Icon name={item.icon} filled={current} className={clsx("relative size-[23px] transition-colors", current && "text-(--stall-ink)")} />
        </span>
        <span className="max-w-full truncate">{item.label}</span>
      </Link>
    );
  };
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
      <Link
        href={action.href}
        aria-label={action.label}
        className="absolute -top-7 left-1/2 z-10 -ml-[30px] grid size-[60px] place-items-center rounded-full bg-violet text-white shadow-[0_4px_0_var(--color-marigold)] transition-[transform,box-shadow] duration-150 active:translate-y-1 active:shadow-none"
      >
        <Icon name="plus" className="size-7" strokeWidth={2.4} />
      </Link>
      <div className="scoop pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid h-[62px] max-w-lg grid-cols-[1fr_1fr_84px_1fr_1fr]">
          {tab(tabs[0])}
          {tab(tabs[1])}
          <span />
          {tab(tabs[2])}
          {tab(tabs[3])}
        </div>
      </div>
    </nav>
  );
}
