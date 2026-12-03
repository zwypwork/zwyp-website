"use client";

import { useState } from "react";
// Apple sign-in is turned off until the Apple Developer account is set up.
// To restore it, uncomment AppleIcon here and the Apple button below, and
// switch the wrapper back to `grid gap-3 sm:grid-cols-2`.
import { /* AppleIcon, */ GoogleIcon } from "@/components/icons/brand-icons";
import { Button } from "@/components/ui/button";
import {
  authErrorMessage,
  isCancelledSignIn,
  signInWithSocial,
  type SocialProvider,
} from "@/lib/firebase/auth";

type SocialSignInProps = {
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onError: (message: string | null) => void;
};

/** Social sign-in buttons (Google; Apple is commented out for now). New accounts continue to onboarding automatically. */
export function SocialSignIn({ disabled, onBusyChange, onError }: SocialSignInProps) {
  const [pending, setPending] = useState<SocialProvider | null>(null);

  async function handle(provider: SocialProvider) {
    onError(null);
    setPending(provider);
    onBusyChange?.(true);
    try {
      await signInWithSocial(provider);
    } catch (error) {
      if (!isCancelledSignIn(error)) onError(authErrorMessage(error));
    } finally {
      setPending(null);
      onBusyChange?.(false);
    }
  }

  const busy = disabled || pending !== null;

  return (
    <div className="grid gap-3">
      <Button
        variant="secondary"
        block
        leading={<GoogleIcon />}
        loading={pending === "google"}
        loadingLabel="Signing in with Google"
        disabled={busy}
        onClick={() => handle("google")}
      >
        Continue with Google
      </Button>
      {/* <Button
        variant="secondary"
        block
        leading={<AppleIcon />}
        loading={pending === "apple"}
        loadingLabel="Signing in with Apple"
        disabled={busy}
        onClick={() => handle("apple")}
      >
        Apple
      </Button> */}
    </div>
  );
}

/** Divider between social sign-in and the email form. */
export function OrDivider() {
  return (
    <div className="flex items-center gap-4 text-[13px] text-muted">
      <span className="h-px flex-1 bg-line" />
      or with email
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
