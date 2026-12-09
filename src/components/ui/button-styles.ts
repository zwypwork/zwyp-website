import { clsx } from "clsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse";
export type ButtonSize = "md" | "sm";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-violet text-white shadow-press hover:bg-spark disabled:bg-violet/45 disabled:shadow-none",
  secondary:
    "bg-white text-ink ring-1 ring-inset ring-line hover:ring-lilac hover:bg-mist/40 disabled:text-muted",
  ghost: "text-violet hover:bg-mist disabled:text-muted",
  inverse: "bg-white text-ink-violet hover:bg-mist disabled:bg-white/60",
};

const SIZES: Record<ButtonSize, string> = {
  md: "h-13 px-6 text-[15px] gap-2.5 rounded-(--radius-field)",
  sm: "h-10 px-4 text-sm gap-2 rounded-lg",
};

/** Button classes, for links that should look like buttons. */
export function buttonStyles(variant: ButtonVariant = "primary", size: ButtonSize = "md", block = false) {
  return clsx(
    "relative inline-flex select-none items-center justify-center font-semibold whitespace-nowrap",
    "transition-[background-color,box-shadow,color] duration-200 disabled:cursor-not-allowed",
    VARIANTS[variant],
    SIZES[size],
    block && "w-full",
  );
}
