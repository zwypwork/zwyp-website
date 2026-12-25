import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Stall } from "@/components/brand/stall";
import { PlateLoader } from "@/components/brand/swap-loader";
import { Icon } from "@/components/icons/icon";

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center text-violet">
      <PlateLoader label={label} />
    </div>
  );
}

/** The heading of a member page, as a stall in its section's colour. */
export function PageTitle({ tone = "ink", ...rest }: ComponentProps<typeof Stall>) {
  return <Stall tone={tone} {...rest} />;
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-[15px] font-semibold text-violet hover:underline">
      <Icon name="arrowLeft" className="size-4" />
      {label}
    </Link>
  );
}

/** Empty or not-found message with an optional next step. */
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="relative flex flex-col items-start gap-4 rounded-(--radius-panel) bg-white px-6 pt-12 pb-7 sm:px-8">
      <EmptyRope />
      <div className="flex flex-col gap-1">
        <p className="font-display text-[1.35rem] leading-tight text-ink-violet">{title}</p>
        <p className="max-w-[52ch] text-pretty text-[15px] leading-relaxed text-muted">{body}</p>
      </div>
      {action}
    </div>
  );
}

/** A bare rope with an empty hook, where a tag would hang. */
export function EmptyRope() {
  return (
    <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-9 w-full text-lilac" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M0 4Q100 34 200 12T400 4" vectorEffect="non-scaling-stroke" />
      <path d="M52 15v14M140 21v14M256 10v14" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}
