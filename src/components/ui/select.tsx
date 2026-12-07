"use client";

import { clsx } from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/icons/icon";

export type SelectOption<T extends string> = { value: T; label: string; disabled?: boolean };

type SelectProps<T extends string> = {
  /** Accessible name; shown above the field when `showLabel` is set. */
  label: string;
  showLabel?: boolean;
  value: T | "";
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  icon?: IconName;
  size?: "sm" | "md";
  invalid?: boolean;
  id?: string;
  className?: string;
};

/**
 * Dropdown that matches the rest of the interface on every platform. Focus
 * stays on the button (the ARIA "select-only combobox" pattern), which works
 * like a native select from the keyboard: arrows, Home/End, Enter, Escape and
 * typing a letter to jump.
 */
export function Select<T extends string>({
  label,
  showLabel,
  value,
  onChange,
  options,
  placeholder = "Choose",
  icon,
  size = "sm",
  invalid,
  id,
  className,
}: SelectProps<T>) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listId = `${triggerId}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [upward, setUpward] = useState(false);
  const selected = options.find((option) => option.value === value);

  const openList = () => {
    const box = triggerRef.current?.getBoundingClientRect();
    if (box) setUpward(window.innerHeight - box.bottom < 300 && box.top > window.innerHeight - box.bottom);
    const index = Math.max(0, options.findIndex((option) => option.value === value));
    setActive(index);
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    close();
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const move = (from: number, step: number) => {
    let next = from;
    for (let i = 0; i < options.length; i++) {
      next = (next + step + options.length) % options.length;
      if (!options[next].disabled) return next;
    }
    return from;
  };

  const onTriggerKey = (event: KeyboardEvent) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      openList();
    }
  };

  const onListKey = (event: KeyboardEvent) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((index) => move(index, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((index) => move(index, -1));
        break;
      case "Home":
        event.preventDefault();
        setActive(move(-1, 1));
        break;
      case "End":
        event.preventDefault();
        setActive(move(options.length, -1));
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
      default:
        if (event.key.length === 1) {
          const letter = event.key.toLowerCase();
          const start = active + 1;
          for (let i = 0; i < options.length; i++) {
            const index = (start + i) % options.length;
            if (!options[index].disabled && options[index].label.toLowerCase().startsWith(letter)) {
              setActive(index);
              break;
            }
          }
        }
    }
  };

  return (
    <div ref={rootRef} className={clsx("relative flex flex-col gap-1.5", className)}>
      {showLabel && (
        <label htmlFor={triggerId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${triggerId}-option-${active}` : undefined}
        aria-label={showLabel ? undefined : `${label}: ${selected?.label ?? placeholder}`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(event) => (open ? onListKey(event) : onTriggerKey(event))}
        className={clsx(
          "group flex w-full items-center gap-2 text-left font-semibold text-ink-violet ring-1 ring-inset outline-none transition-[box-shadow,background-color] duration-200 focus-visible:ring-2 focus-visible:ring-spark",
          size === "sm" ? "h-11 rounded-[14px] px-3.5 text-sm" : "h-13 rounded-(--radius-field) px-4 text-[15px]",
          invalid ? "bg-white ring-danger/60" : open ? "bg-white ring-spark" : "bg-white/90 ring-line hover:ring-lilac",
        )}
      >
        {icon && <Icon name={icon} className="size-[18px] shrink-0 text-violet" />}
        <span className={clsx("flex-1 truncate", !selected && "font-normal text-muted")}>{selected?.label ?? placeholder}</span>
        <Icon
          name="chevronDown"
          className={clsx("size-4 shrink-0 text-muted transition-transform duration-300 ease-(--ease-out-soft)", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: upward ? 6 : -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: upward ? 4 : -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            style={{ transformOrigin: upward ? "bottom" : "top" }}
            onPointerDown={(event) => event.preventDefault()}
            className={clsx(
              "absolute z-50 max-h-72 min-w-full overflow-y-auto overscroll-contain rounded-2xl bg-white p-1.5 shadow-lift ring-1 ring-line outline-none",
              upward ? "bottom-full mb-2" : "top-full mt-2",
            )}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li
                  key={option.value}
                  id={`${triggerId}-option-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onPointerMove={() => !option.disabled && setActive(index)}
                  onClick={() => choose(index)}
                  className={clsx(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap",
                    option.disabled && "cursor-not-allowed opacity-40",
                    index === active && !option.disabled ? "bg-mist text-ink-violet" : "text-ink",
                    isSelected && "font-semibold",
                  )}
                >
                  {option.label}
                  {isSelected && <Icon name="check" className="size-4 text-violet" />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
