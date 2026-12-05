"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/firebase/notifications";
import { timeAgo } from "@/lib/market/format";
import { useNotifications } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { NotificationType } from "@/types/market";
import { EmptyState, PageLoader, PageTitle } from "./page-bits";

const ICON: Record<NotificationType, IconName> = {
  deal_new: "swap",
  deal_accepted: "check",
  deal_declined: "close",
  deal_countered: "swap",
  deal_cancelled: "close",
  message: "chat",
  done_reminder: "check",
  rate_request: "star",
};

/** Alerts about offers, replies, messages and ratings. */
export function NotificationsView() {
  const items = useNotifications();
  const profile = useProfile();
  const [clearing, setClearing] = useState(false);

  if (!items || !profile) return <PageLoader label="Loading alerts" />;
  const unread = items.filter((item) => !item.read).length;

  async function clearAll() {
    setClearing(true);
    try {
      await markAllNotificationsRead(profile!.uid, items!);
    } finally {
      setClearing(false);
    }
  }

  return (
    <>
      <PageTitle title="Alerts">
        {unread > 0 && (
          <Button variant="secondary" size="sm" onClick={clearAll} loading={clearing} loadingLabel="Marking as read">
            Mark all as read
          </Button>
        )}
      </PageTitle>
      {items.length === 0 ? (
        <EmptyState title="No alerts yet" body="You'll hear here when someone makes an offer, replies, or sends a message." />
      ) : (
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-(--radius-panel) bg-white ring-1 ring-line">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.link}
                onClick={() => !item.read && markNotificationRead(profile.uid, item.id).catch(() => undefined)}
                className={clsx("flex items-start gap-4 px-5 py-4 transition-colors hover:bg-mist/40", !item.read && "bg-mist/30")}
              >
                <span className={clsx("grid size-10 shrink-0 place-items-center rounded-xl", item.read ? "bg-line/50 text-muted" : "bg-violet text-white")}>
                  <Icon name={ICON[item.type] ?? "bell"} className="size-[19px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={clsx("text-[15px] text-ink", !item.read && "font-semibold")}>{item.title}</span>
                  <span className="line-clamp-2 text-sm text-muted">{item.body}</span>
                </span>
                <span className="shrink-0 text-[13px] text-muted">{timeAgo(item.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
