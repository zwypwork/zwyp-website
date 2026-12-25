import { clsx } from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
import { Lights } from "@/components/season/season";

/** Each part of the market has its own stall colour. */
export type Tone = "violet" | "ink" | "leaf" | "marigold" | "rani" | "sky";

export const toneClass = (tone: Tone) => `tone-${tone}`;

type StallProps = {
  tone?: Tone;
  title: ReactNode;
  /** One line under the title. */
  note?: ReactNode;
  /** Where the arrow above the title goes. */
  back?: { href: string; label: string };
  /** Buttons beside the title. */
  children?: ReactNode;
  /** A face or logo in front of the title. */
  lead?: ReactNode;
  /** Lines the title up with a narrow page. */
  narrow?: boolean;
  /** An object or scene on the right, on wide screens. */
  art?: ReactNode;
  className?: string;
};

/** The top of a page: a market stall in its section's colour, with an awning hanging from it. */
export function Stall({ tone = "violet", title, note, back, children, lead, narrow, art, className }: StallProps) {
  return (
    <header className={clsx("stall bleed -mt-(--main-top) mb-6 sm:mb-8", toneClass(tone), className)}>
      <Lights />
      <div className="stall-top">
        <div className="shell">
          <div className={clsx("mx-auto flex w-full items-end justify-between gap-6", narrow && "max-w-2xl")}>
          <div className="flex min-w-0 flex-1 flex-col gap-x-8 gap-y-4 pt-5 pb-4 sm:pt-7 sm:pb-5 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              {back && (
                <Link href={back.href} className="mb-2 inline-flex min-h-8 items-center gap-1.5 text-[15px] font-semibold opacity-90 hover:opacity-100 hover:underline">
                  <Icon name="arrowLeft" className="size-[18px]" />
                  {back.label}
                </Link>
              )}
              <div className="flex items-center gap-4 sm:gap-6">
              {lead}
              <div className="min-w-0">
              <h1 className="font-display text-[clamp(1.95rem,4.6vw,3.1rem)] leading-[1.04] tracking-[-0.01em] text-balance break-words">{title}</h1>
              {note && <div className="mt-1.5 max-w-[58ch] text-base leading-snug opacity-90">{note}</div>}
              </div>
              </div>
            </div>
            {children && <div className="flex shrink-0 flex-wrap items-center gap-3 pb-1">{children}</div>}
          </div>
          {art && <div className="hidden shrink-0 lg:block">{art}</div>}
          </div>
        </div>
      </div>
      <Valance />
    </header>
  );
}

/** The scalloped edge of an awning. Sits right under something in the same tone. */
export function Valance({ className }: { className?: string }) {
  return <div aria-hidden className={clsx("valance", className)} />;
}
