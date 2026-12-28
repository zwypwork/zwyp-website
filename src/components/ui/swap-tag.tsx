"use client";

import { clsx } from "clsx";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/icon";

type SwapTagProps = {
  children: ReactNode;
  /** Visual tone of a static tag. */
  tone?: "mist" | "violet" | "marigold" | "white";
  className?: string;
};

const TONES = {
  mist: { "--tag-bg": "var(--color-mist)", "--tag-fg": "var(--color-heading)" },
  violet: { "--tag-bg": "var(--color-violet)", "--tag-fg": "#fff" },
  marigold: { "--tag-bg": "var(--color-marigold)", "--tag-fg": "var(--color-ink-violet)" },
  white: { "--tag-bg": "var(--color-card)", "--tag-fg": "var(--color-heading)" },
} as const;

/** A static swap tag, used to display a value such as a want or an item. */
export function SwapTag({ children, tone = "mist", className }: SwapTagProps) {
  return (
    <span className={clsx("swap-tag text-sm", className)} style={TONES[tone] as React.CSSProperties}>
      {children}
    </span>
  );
}

type SelectableTagProps = {
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** Shows a remove cross instead of a tick when selected. */
  removable?: boolean;
  disabled?: boolean;
};

/**
 * A swap tag that can be picked. When selected it fills violet and swings on
 * its eyelet, like a tag being flicked on its string.
 */
export function SelectableTag({ label, selected, onToggle, removable, disabled }: SelectableTagProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      disabled={disabled && !selected}
      aria-pressed={selected}
      aria-label={removable ? `Remove ${label}` : undefined}
      animate={
        reduceMotion
          ? undefined
          : selected
            ? { rotate: [0, -7, 4, -2, 0] }
            : { rotate: 0 }
      }
      transition={{ duration: 0.6, ease: "easeOut" }}
      whileTap={{ scale: 0.95 }}
      className={clsx(
        "swap-tag text-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45",
        !selected && "hover:[--tag-bg:var(--color-edge)]",
      )}
      style={(selected ? TONES.violet : TONES.mist) as React.CSSProperties}
    >
      {label}
      {selected && (
        <Icon name={removable ? "close" : "check"} className="-mr-1 size-4" draw strokeWidth={2.2} />
      )}
    </motion.button>
  );
}
