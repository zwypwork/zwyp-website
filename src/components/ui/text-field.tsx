"use client";

import { clsx } from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/icon";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label: ReactNode;
  icon?: IconName;
  error?: string;
  hint?: ReactNode;
  /** Adds a show/hide toggle; use with type="password". */
  revealable?: boolean;
};

/** Labelled text input with an optional leading icon, inline error and password reveal. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, icon, error, hint, revealable, type = "text", className, id, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const [revealed, setRevealed] = useState(false);
  const inputType = revealable ? (revealed ? "text" : "password") : type;

  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div
        className={clsx(
          "group relative flex h-13 items-center rounded-(--radius-field) bg-white ring-1 ring-inset transition-shadow duration-200",
          error
            ? "ring-danger/60 focus-within:ring-2 focus-within:ring-danger"
            : "ring-line hover:ring-lilac focus-within:ring-2 focus-within:ring-spark",
        )}
      >
        {icon && (
          <Icon
            name={icon}
            className="pointer-events-none absolute left-4 text-muted transition-colors group-focus-within:text-violet"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={clsx(
            "h-full w-full rounded-(--radius-field) bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/70",
            icon ? "pl-12" : "pl-4",
            revealable ? "pr-12" : "pr-4",
          )}
          {...rest}
        />
        {revealable && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
            className="absolute right-2 grid size-9 place-items-center rounded-lg text-muted hover:bg-mist hover:text-violet"
          >
            <Icon key={revealed ? "shown" : "hidden"} name={revealed ? "eyeOff" : "eye"} draw />
          </button>
        )}
      </div>
      <AnimatePresence initial={false} mode="wait">
        {error ? (
          <motion.p
            key="error"
            id={messageId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 text-[13px] text-danger"
          >
            <Icon name="alert" className="size-4" />
            {error}
          </motion.p>
        ) : hint ? (
          <p key="hint" id={messageId} className="text-[13px] text-muted">
            {hint}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
