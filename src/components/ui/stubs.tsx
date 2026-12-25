import { clsx } from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";

type StubProps = { label: string; value: ReactNode; href?: string; highlight?: boolean; /** Small print under the label. */ extra?: ReactNode };

/** Numbers side by side, like the torn-off stubs of one ticket. */
export function Stubs({ label, items, className }: { label: string; items: StubProps[]; className?: string }) {
  return (
    <ul aria-label={label} className={clsx("flex", className)}>
      {items.map((item) => (
        <li key={item.label} className="min-w-0 flex-1 not-first:border-l-2 not-first:border-dashed not-first:border-paper">
          <Stub {...item} />
        </li>
      ))}
    </ul>
  );
}

function Stub({ label, value, href, highlight, extra }: StubProps) {
  const look = clsx(
    "flex h-full flex-col items-center gap-1 rounded-2xl px-1 py-4 text-center sm:py-5",
    highlight ? "bg-marigold" : "bg-white",
    href && "transition-colors duration-200",
    href && (highlight ? "hover:bg-[#ffc655]" : "hover:bg-mist"),
  );
  const body = (
    <>
      <span className="font-display text-[1.75rem] leading-none text-ink-violet tabular-nums sm:text-[2.25rem]">{value}</span>
      <span className={clsx("text-[13px] font-medium sm:text-[15px]", highlight ? "text-ink-violet" : "text-muted")}>{label}</span>
      {extra}
    </>
  );
  return href ? (
    <Link href={href} className={look}>
      {body}
    </Link>
  ) : (
    <div className={look}>{body}</div>
  );
}
