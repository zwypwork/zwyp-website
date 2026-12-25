import { clsx } from "clsx";
import Link from "next/link";
import { LogoMark } from "./logo-mark";

/** The logo and name, linking home. */
export function Wordmark({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={clsx("flex items-center gap-2 rounded-lg", className)} aria-label="Zwyp home">
      <LogoMark className="size-9" />
      <span className="font-display text-[25px] leading-none tracking-[-0.01em]">zwyp</span>
    </Link>
  );
}
