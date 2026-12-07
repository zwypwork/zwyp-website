"use client";

import { clsx } from "clsx";
import { motion } from "motion/react";
import { useId, useRef, type KeyboardEvent } from "react";

type Option<T extends string> = { id: T; label: string };

type SegmentedProps<T extends string> = {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** A row of mutually exclusive choices; the white thumb slides to the chosen one. */
export function Segmented<T extends string>({ label, options, value, onChange, className }: SegmentedProps<T>) {
  const layoutId = useId();
  const groupRef = useRef<HTMLDivElement>(null);

  const onKey = (event: KeyboardEvent) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = options.findIndex((option) => option.id === value);
    const next = options[(index + step + options.length) % options.length];
    onChange(next.id);
    groupRef.current?.querySelector<HTMLButtonElement>(`[data-id="${next.id}"]`)?.focus();
  };

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKey}
      className={clsx("inline-flex rounded-[14px] bg-mist/80 p-1 ring-1 ring-line/60 ring-inset", className)}
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            data-id={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.id)}
            className={clsx(
              "relative h-9 flex-1 rounded-[10px] px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-200",
              selected ? "text-ink-violet" : "text-muted hover:text-ink-violet",
            )}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[10px] bg-white shadow-press"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
