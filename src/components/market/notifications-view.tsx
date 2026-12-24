"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/firebase/notifications";
import { shortAgo } from "@/lib/market/format";
import { useNotifications } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { AppNotification, NotificationType } from "@/types/market";
import { EmptyState, PageLoader } from "./page-bits";
import { PushPrompt } from "./push-prompt";

const ICON: Record<NotificationType, IconName> = {
  deal_new: "swap",
  deal_accepted: "check",
  deal_declined: "close",
  deal_countered: "swap",
  deal_cancelled: "close",
  message: "chat",
  done_reminder: "check",
  rate_request: "star",
  rated_you: "star",
  offer_expiring: "bell",
  meet_reminder: "check",
  item_match: "tag",
  scratch_card: "coin",
  order_new: "bag",
  order_update: "bag",
  post_comment: "chat",
  brand_update: "bag",
};

/** One row on the page: a single alert, or several messages from the same chat folded together. */
type Row = {
  key: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string;
  unread: boolean;
  createdAt: Date | null;
  ids: string[];
};

/**
 * Builds the rows for one day group. Messages from the same deal fold into a
 * single "3 new messages" row placed where the newest one was, so a busy chat
 * doesn't push everything else down.
 */
function toRows(items: AppNotification[]): Row[] {
  const rows: Row[] = [];
  const chats = new Map<string, { row: Row; items: AppNotification[] }>();

  for (const item of items) {
    if (item.type !== "message") {
      rows.push({ ...item, key: item.id, unread: !item.read, ids: [item.id] });
      continue;
    }
    const chat = chats.get(item.link);
    if (chat) {
      chat.items.push(item);
      continue;
    }
    const row: Row = { ...item, key: item.id, unread: !item.read, ids: [item.id] };
    chats.set(item.link, { row, items: [item] });
    rows.push(row);
  }

  for (const { row, items: messages } of chats.values()) {
    const unread = messages.filter((message) => !message.read);
    const count = unread.length || messages.length;
    row.ids = messages.map((message) => message.id);
    row.unread = unread.length > 0;
    row.title = count === 1 ? "New message" : unread.length ? `${count} new messages` : `${count} messages`;
  }
  return rows;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.getTime();
}

/** Alerts about offers, replies, messages and ratings, grouped into today and earlier. */
export function NotificationsView() {
  const items = useNotifications();
  const profile = useProfile();
  const [clearing, setClearing] = useState(false);

  if (!items || !profile) return <PageLoader label="Loading alerts" />;
  const uid = profile.uid;
  const unread = items.some((item) => !item.read);

  const cutoff = startOfToday();
  const groups = [
    { label: "Today", rows: toRows(items.filter((item) => !item.createdAt || item.createdAt.getTime() >= cutoff)) },
    { label: "Earlier", rows: toRows(items.filter((item) => item.createdAt && item.createdAt.getTime() < cutoff)) },
  ].filter((group) => group.rows.length > 0);

  async function clearAll() {
    setClearing(true);
    try {
      await markAllNotificationsRead(uid, items!);
    } finally {
      setClearing(false);
    }
  }

  function open(row: Row) {
    if (!row.unread) return;
    const unreadIds = items!.filter((item) => row.ids.includes(item.id) && !item.read).map((item) => item.id);
    for (const id of unreadIds) markNotificationRead(uid, id).catch(() => undefined);
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h1 className="font-display text-[2.2rem] leading-[1.05] text-ink-violet sm:text-[2.6rem]">Alerts</h1>
        {unread && (
          <button
            type="button"
            onClick={clearAll}
            disabled={clearing}
            className="mb-1 text-[15px] font-semibold text-violet hover:underline disabled:opacity-50"
          >
            {clearing ? "Marking as read…" : "Mark all read"}
          </button>
        )}
      </div>

      <PushPrompt place="alerts" />

      {groups.length === 0 ? (
        <EmptyState title="No alerts yet" body="You'll hear here when someone makes an offer, replies, or lists something you want." />
      ) : (
        <div className="flex flex-col gap-7">
          {groups.map((group) => (
            <section key={group.label} aria-label={group.label}>
              <h2 className="mb-3 text-[15px] text-muted">{group.label}</h2>
              <ul className="flex flex-col gap-3">
                {group.rows.map((row) => (
                  <li key={row.key}>
                    <Link
                      href={row.link}
                      onClick={() => open(row)}
                      className="flex items-start gap-4 rounded-xl bg-white p-4 shadow-card ring-1 ring-line/60 transition-shadow hover:shadow-lift sm:p-5"
                    >
                      <span
                        className={clsx(
                          "grid size-11 shrink-0 place-items-center rounded-lg bg-mist",
                          row.unread ? "text-violet" : "text-muted",
                        )}
                      >
                        <Icon name={ICON[row.type] ?? "bell"} className="size-5" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-[15px] leading-snug font-semibold text-ink sm:text-base">
                          {row.title}
                          {row.unread && (
                            <span className="ml-2 inline-block size-2 rounded-full bg-violet align-middle">
                              <span className="sr-only">Unread</span>
                            </span>
                          )}
                        </span>
                        <span className="line-clamp-2 text-sm text-muted sm:text-[15px]">{row.body}</span>
                      </span>
                      <span className="shrink-0 pt-0.5 text-[13px] text-muted tabular-nums">{shortAgo(row.createdAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
