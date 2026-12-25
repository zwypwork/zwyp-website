import { clsx } from "clsx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse" | "marigold" | "danger";
export type ButtonSize = "md" | "sm";

const SIZES: Record<ButtonSize, string> = {
  md: "h-13 px-6 text-[16px] gap-2.5",
  sm: "h-11 px-4 text-[15px] gap-2 [--reach:3px]",
};

/** Button classes (see .btn in globals.css), for links that should look like buttons. */
export function buttonStyles(variant: ButtonVariant = "primary", size: ButtonSize = "md", block = false) {
  return clsx("btn", `btn-${variant}`, SIZES[size], block && "w-full");
}
