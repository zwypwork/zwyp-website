import { clsx } from "clsx";

export type PillTone = "violet" | "marigold" | "success" | "muted" | "danger";

const TONES: Record<PillTone, string> = {
  violet: "bg-mist text-violet",
  marigold: "bg-marigold/15 text-[#8a5a00]",
  success: "bg-success/10 text-success",
  muted: "bg-line/60 text-muted",
  danger: "bg-danger/8 text-danger",
};

/** Small rounded status label. */
export function StatusPill({ tone = "violet", children, className }: { tone?: PillTone; children: React.ReactNode; className?: string }) {
  return (
    <span className={clsx("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap", TONES[tone], className)}>
      {children}
    </span>
  );
}
