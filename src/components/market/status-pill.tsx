import { clsx } from "clsx";

export type PillTone = "violet" | "marigold" | "success" | "muted" | "danger" | "white";

const TONES: Record<PillTone, string> = {
  violet: "bg-mist text-violet",
  marigold: "bg-marigold text-ink-violet",
  success: "bg-success/10 text-success",
  muted: "bg-line/70 text-muted",
  white: "bg-white text-ink-violet",
  danger: "bg-danger/8 text-danger",
};

/** Small status label. */
export function StatusPill({ tone = "violet", children, className }: { tone?: PillTone; children: React.ReactNode; className?: string }) {
  return (
    <span className={clsx("inline-flex h-6.5 items-center rounded-md px-2 text-[13px] font-bold whitespace-nowrap", TONES[tone], className)}>
      {children}
    </span>
  );
}
