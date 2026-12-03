"use client";

import Link from "next/link";
import { LogoMark } from "@/components/brand/logo-mark";
import { SignOutButton } from "@/components/session/sign-out-button";

/** Top bar for signed-in screens. */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label="Zwyp home">
          <LogoMark className="size-8" />
          <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
        </Link>
        <SignOutButton />
      </div>
    </header>
  );
}
