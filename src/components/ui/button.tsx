"use client";

import { clsx } from "clsx";
import { motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";
import { SwapLoader } from "@/components/brand/swap-loader";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "./button-styles";

export type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Text read by screen readers while `loading` is true. */
  loadingLabel?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  block?: boolean;
  children?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel = "Working",
  leading,
  trailing,
  block = false,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 600, damping: 30 }}
      className={clsx(buttonStyles(variant, size, block), className)}
      {...rest}
    >
      <span className={clsx("inline-flex items-center gap-[inherit]", loading && "invisible")}>
        {leading}
        {children}
        {trailing}
      </span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <SwapLoader className={size === "md" ? "size-6" : "size-5"} label={loadingLabel} />
        </span>
      )}
    </motion.button>
  );
}
