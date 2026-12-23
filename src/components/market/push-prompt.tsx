"use client";

import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { pushState, turnOffPush, turnOnPush, type PushState } from "@/lib/firebase/browser-push";

const LATER_KEY = "zwyp:push-later";

const TEXT: Record<Exclude<PushState, "on">, { title: string; body: string }> = {
  off: {
    title: "Get notified on this device",
    body: "See offers, replies and messages as they arrive, even when Zwyp is closed.",
  },
  blocked: {
    title: "Notifications are blocked for Zwyp",
    body: "Open the site settings next to the address bar, allow notifications, then reload this page.",
  },
  "needs-install": {
    title: "Add Zwyp to your Home Screen to get notified",
    body: "In Safari, tap Share, then Add to Home Screen. Open Zwyp from there and turn on notifications on the Alerts page.",
  },
  unsupported: {
    title: "This browser can't show notifications",
    body: "Open Zwyp in Chrome, Edge, Firefox or Safari to get them.",
  },
};

/**
 * Turns browser notifications on or off. The Alerts page always shows where
 * things stand; Home only asks, until the person answers.
 */
export function PushPrompt({ place }: { place: "home" | "alerts" }) {
  const [state, setState] = useState<PushState | null>(null);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Known only in the browser, so it is read after the first paint.
    const frame = requestAnimationFrame(() => {
      setState(pushState());
      try {
        setHidden(place === "home" && localStorage.getItem(LATER_KEY) !== null);
      } catch {
        // Storage is blocked; keep asking.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [place]);

  if (!state || hidden) return null;
  if (place === "home" && state !== "off" && state !== "needs-install") return null;

  async function run(action: () => Promise<PushState | void>) {
    setBusy(true);
    setFailed(false);
    try {
      await action();
    } catch (error) {
      console.error("Notifications not changed", error);
      setFailed(true);
    } finally {
      setState(pushState());
      setBusy(false);
    }
  }

  function later() {
    setHidden(true);
    try {
      localStorage.setItem(LATER_KEY, "1");
    } catch {
      // Only hidden for this visit, then.
    }
  }

  if (state === "on") {
    return (
      <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted">
        Notifications are on for this device.
        <button
          type="button"
          disabled={busy}
          onClick={() => run(turnOffPush)}
          className="font-semibold text-violet hover:underline disabled:opacity-50"
        >
          Turn off
        </button>
      </p>
    );
  }

  const { title, body } = TEXT[state];
  return (
    <section
      className={clsx(
        "flex flex-col gap-4 rounded-[14px] bg-white p-5 shadow-card ring-1 ring-line sm:flex-row sm:items-center",
        place === "alerts" && "mb-7",
      )}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-mist text-violet max-sm:hidden">
        <Icon name="bell" className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="font-semibold text-ink">{title}</h2>
        <p className="max-w-[60ch] text-[15px] text-ink/80">{body}</p>
        {failed && (
          <p role="alert" className="text-sm text-danger">
            That didn&apos;t work. Check your connection and try again.
          </p>
        )}
      </div>
      {(state === "off" || place === "home") && (
        <div className="flex shrink-0 gap-2">
          {state === "off" && (
            <Button size="sm" loading={busy} loadingLabel="Turning on notifications" onClick={() => run(turnOnPush)}>
              Turn on
            </Button>
          )}
          {place === "home" && (
            <Button size="sm" variant="ghost" onClick={later}>
              Not now
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
