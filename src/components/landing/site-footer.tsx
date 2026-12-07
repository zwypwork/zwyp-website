import Link from "next/link";
import { LogoMark } from "@/components/brand/logo-mark";

const linkStyle = "underline decoration-line underline-offset-4 hover:text-violet";

/** Footer for public pages: brand line, legal links and photo credit. */
export function SiteFooter() {
  return (
    <footer className="shell flex flex-wrap items-center justify-between gap-4 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-sm text-muted">
      <span className="flex items-center gap-2">
        <LogoMark className="size-6" />
        <span>Zwyp: have, want, swap.</span>
      </span>
      <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/privacy" className={linkStyle}>
          Privacy policy
        </Link>
        <Link href="/terms" className={linkStyle}>
          Terms of service
        </Link>
        <span>
          Item photos from{" "}
          <a href="https://unsplash.com" className={linkStyle}>
            Unsplash
          </a>
        </span>
      </nav>
    </footer>
  );
}
