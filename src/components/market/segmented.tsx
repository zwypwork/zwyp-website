"use client";

import { clsx } from "clsx";

type Option<T extends string> = { id: T; label: string };

type SegmentedProps<T extends string> = {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** A row of mutually exclusive choices. */
export function Segmented<T extends string>({ label, options, value, onChange, className }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={clsx("inline-flex rounded-[14px] bg-mist/70 p-1", className)}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={clsx(
              "h-9 flex-1 rounded-[10px] px-4 text-sm font-semibold whitespace-nowrap transition-colors",
              selected ? "bg-white text-ink-violet shadow-press" : "text-muted hover:text-ink-violet",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
