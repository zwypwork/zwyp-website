"use client";

import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/firebase/auth";

/** Signs out; the session gate then returns the visitor to sign-in. */
export function SignOutButton({ variant = "ghost", className }: { variant?: "ghost" | "secondary"; className?: string }) {
  const [pending, setPending] = useState(false);

  async function handle() {
    setPending(true);
    try {
      await signOut();
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      variant={variant} className={className}
      size="sm"
      onClick={handle}
      loading={pending}
      loadingLabel="Signing out"
      leading={<Icon name="logout" className="size-[18px]" />}
    >
      Sign out
    </Button>
  );
}
