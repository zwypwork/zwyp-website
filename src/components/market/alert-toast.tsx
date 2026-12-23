"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { refreshPush } from "@/lib/firebase/browser-push";
import { markNotificationRead } from "@/lib/firebase/notifications";
import { useMarketStore } from "@/stores/market-store";
import { useSessionUser } from "@/stores/session-store";

type Toast = { key: string; title: string; body: string; link: string; id: string | null };

const SHOWN_MS = 8000;

/** Shows an alert on screen the moment it arrives, whichever page the member is on. */
export function AlertToast() {
  const uid = useSessionUser()?.uid;
  const [toast, setToast] = useState<Toast | null>(null);
  const seen = useRef<Set<string> | null>(null);

  useEffect(() => {
    seen.current = null;
    if (!uid) return;
    refreshPush();
    return useMarketStore.subscribe(({ notifications }) => {
      if (!notifications) return;
      // What was there when the page opened is not news.
      const known = seen.current;
      seen.current = new Set([...(known ?? []), ...notifications.map((item) => item.id)]);
      if (!known) return;
      const fresh = notifications.filter(
        (item) => !item.read && !known.has(item.id) && item.link !== window.location.pathname,
      );
      if (fresh.length === 0 || window.location.pathname === "/notifications") return;
      const [first] = fresh;
      setToast(
        fresh.length === 1
          ? { key: first.id, title: first.title, body: first.body, link: first.link, id: first.id }
          : { key: first.id, title: `${fresh.length} new alerts`, body: first.title, link: "/notifications", id: null },
      );
    });
  }, [uid]);

  useEffect(() => {
    if (!toast) return;
    let timer: ReturnType<typeof setTimeout>;
    // Waits for the member to come back to the tab before it starts counting.
    const count = () => {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(() => setToast(null), SHOWN_MS);
    };
    count();
    document.addEventListener("visibilitychange", count);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", count);
    };
  }, [toast]);

  function open() {
    if (uid && toast?.id) markNotificationRead(uid, toast.id).catch(() => undefined);
    setToast(null);
  }

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top)+5.5rem)] z-40 flex justify-center sm:right-10 sm:left-auto"
    >
      <AnimatePresence mode="wait">
        {toast && uid && (
          <motion.div
            key={toast.key}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-1 rounded-xl bg-white p-2 shadow-lift ring-1 ring-line sm:w-96"
          >
            <Link href={toast.link} onClick={open} className="flex min-w-0 flex-1 items-start gap-3 rounded-lg p-2 hover:bg-mist/40">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-mist text-violet">
                <Icon name="bell" className="size-5" />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[15px] leading-snug font-semibold text-ink">{toast.title}</span>
                <span className="line-clamp-2 text-sm text-muted">{toast.body}</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-mist"
            >
              <Icon name="close" className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
