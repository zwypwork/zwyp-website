import type { ReactNode } from "react";

/** Title and supporting line at the top of each auth screen. */
export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="font-display text-[clamp(2rem,4.6vw,2.9rem)] leading-[1.04] text-ink-violet">{title}</h1>
      {children && <p className="text-pretty text-base leading-relaxed text-muted">{children}</p>}
    </header>
  );
}
