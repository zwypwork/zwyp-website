import Link from "next/link";
import type { ReactNode } from "react";
import { SwapLoader } from "@/components/brand/swap-loader";
import { Icon } from "@/components/icons/icon";

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center text-violet">
      <SwapLoader className="size-10" label={label} />
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="font-display text-[2.2rem] leading-[1.05] text-ink-violet sm:text-[2.6rem]">{title}</h1>
      {children}
    </div>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-violet hover:underline">
      <Icon name="arrowLeft" className="size-4" />
      {label}
    </Link>
  );
}

/** Empty or not-found message with an optional next step. */
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-(--radius-panel) border-2 border-dashed border-lilac/70 px-6 py-8 sm:px-8">
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-ink">{title}</p>
        <p className="max-w-[52ch] text-pretty text-[15px] leading-relaxed text-muted">{body}</p>
      </div>
      {action}
    </div>
  );
}
