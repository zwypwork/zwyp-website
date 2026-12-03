import type { ReactNode } from "react";

/** Title and supporting line at the top of each auth screen. */
export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="font-display text-[2.15rem] leading-[1.1] text-ink-violet sm:text-[2.5rem]">{title}</h1>
      {children && <p className="text-pretty text-[15px] leading-relaxed text-muted">{children}</p>}
    </header>
  );
}
