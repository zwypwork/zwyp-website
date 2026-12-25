"use client";

import { useEffect, useState } from "react";
// Apple sign-in is turned off until the Apple Developer account is set up.
// To restore it, uncomment AppleIcon here and the Apple button below, and
// switch the wrapper back to `grid gap-3 sm:grid-cols-2`.
import { /* AppleIcon, */ GoogleIcon } from "@/components/icons/brand-icons";
import { Button } from "@/components/ui/button";
import {
  authErrorMessage,
  finishRedirectSignIn,
  inAppBrowserName,
  isCancelledSignIn,
  signInWithSocial,
  type SocialProvider,
} from "@/lib/firebase/auth";
import { warmUpPopups } from "@/lib/firebase/client";

type SocialSignInProps = {
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onError: (message: string | null) => void;
};

/** Social sign-in buttons (Google; Apple is commented out for now). New accounts continue to onboarding automatically. */
export function SocialSignIn({ disabled, onBusyChange, onError }: SocialSignInProps) {
  const [pending, setPending] = useState<SocialProvider | null>(null);
  const [inApp, setInApp] = useState<string | null>(null);

  useEffect(() => {
    // Read on the device only; the server can't know which browser this is.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInApp(inAppBrowserName());
    warmUpPopups();
    // A redirect sign-in that failed comes back here; say why.
    finishRedirectSignIn().catch((error) => {
      if (!isCancelledSignIn(error)) onError(authErrorMessage(error));
    });
  }, [onError]);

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
      {inApp && <InAppNotice app={inApp} />}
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

/** Google blocks sign-in inside other apps' built-in browsers; say so and offer the way out. */
function InAppNotice({ app }: { app: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div role="note" className="rounded-(--radius-field) bg-marigold/12 px-4 py-3 text-sm text-ink ring-1 ring-marigold/30">
      <p className="font-semibold">Google sign-in doesn&apos;t work inside {app}.</p>
      <p className="mt-1 text-muted">
        Open zwyp.in in Chrome or Safari (use the menu and choose &ldquo;Open in browser&rdquo;), or sign in with email
        below.
      </p>
      <button type="button" onClick={copyLink} className="mt-2 font-semibold text-violet underline-offset-2 hover:underline">
        {copied ? "Link copied" : "Copy link"}
      </button>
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
