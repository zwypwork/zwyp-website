import { clsx } from "clsx";
import Link from "next/link";
import { LogoHat } from "@/components/season/season";
import { LogoMark } from "./logo-mark";

/** The logo and name, linking home. */
export function Wordmark({ href = "/", className, inBar }: { href?: string; className?: string; /** In the top bar, where narrow phones need the room for icons. */ inBar?: boolean }) {
  return (
    <Link href={href} className={clsx("flex items-center gap-2 rounded-lg", inBar && "max-[389px]:gap-1.5", className)} aria-label="Zwyp home">
      <span className="relative">
        <LogoMark className={inBar ? "size-9 max-[389px]:size-8" : "size-9"} />
        <LogoHat />
      </span>
      <span className={clsx("font-display text-[25px] leading-none tracking-[-0.01em]", inBar && "max-[389px]:text-[21px] max-[339px]:hidden")}>zwyp</span>
    </Link>
  );
}
