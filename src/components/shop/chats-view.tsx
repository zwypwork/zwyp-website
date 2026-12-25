"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { useLive } from "@/components/market/hooks";
import { BackLink, EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { ReportDialog } from "@/components/market/report-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { sendChat, subscribeChat, subscribeChatMessages, subscribeChats } from "@/lib/firebase/shop";
import { shortAgo, timeAgo } from "@/lib/market/format";
import { useProfile } from "@/stores/session-store";
import type { BrandChat } from "@/types/shop";

const otherName = (chat: BrandChat, uid: string) => (chat.brandId === uid ? chat.shopperName : chat.brandName);

/** Chats between shoppers and brands, from either side. */
export function ChatsView() {
  const uid = useProfile()?.uid ?? null;
  const chats = useLive<BrandChat[]>(uid, subscribeChats, []);
  if (!chats || !uid) return <PageLoader label="Loading messages" />;
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="Messages" tone="rani" narrow back={{ href: "/shop", label: "Shop" }} />
      {chats.length === 0 ? (
        <EmptyState title="No messages yet" body="Open a product and press Chat with brand to ask something." />
      ) : (
        <ul className="flex flex-col gap-3">
          {chats.map((chat) => (
            <li key={chat.id}>
              <Link href={`/shop/chats/${chat.id}`} className="row-card [--edge:var(--color-rani)]">
                <Avatar name={otherName(chat, uid)} size={44} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold text-ink">{otherName(chat, uid)}</span>
                  <span className="truncate text-sm text-muted">
                    {chat.last?.senderId === uid && "You: "}
                    {chat.last?.text}
                  </span>
                </span>
                <span className="text-[13px] text-muted">{shortAgo(chat.updatedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Message = { id: string; senderId: string; text: string; createdAt: Date | null };

export function ChatView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const uid = useProfile()?.uid ?? null;
  const chat = useLive<BrandChat | null>(id, subscribeChat, null);
  const messages = useLive<Message[]>(chat ? id : null, subscribeChatMessages, []);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);
  const end = useRef<HTMLLIElement>(null);

  useEffect(() => {
    // Only the chat moves; scrolling to the message would drag the whole page down with it.
    const box = end.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages?.length]);

  if (chat === undefined || !uid) return <PageLoader label="Loading chat" />;
  if (!chat) {
    return (
      <>
        <BackLink href="/shop/chats" label="Messages" />
        <EmptyState title="No chat here yet" body="Shoppers start the chat with a brand. Once they write, it shows in your messages." />
      </>
    );
  }
  const seller = chat.brandId === uid;

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    setSending(true);
    setError(null);
    try {
      await sendChat(id, body);
      setText("");
    } catch (cause) {
      setError(problem(cause, "Not sent. Try again."));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <BackLink href="/shop/chats" label="Messages" />
      <section className="surface flex h-[min(38rem,70dvh)] flex-col overflow-hidden rounded-(--radius-panel)">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h1 className="truncate font-display text-[1.4rem] text-ink-violet">{otherName(chat, uid)}</h1>
          <button type="button" onClick={() => setReporting(true)} className="flex items-center gap-1.5 text-sm text-muted hover:text-danger">
            <Icon name="flag" className="size-4" />
            Report
          </button>
        </div>
        <ul className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4 sm:px-5" aria-live="polite">
          {messages?.length === 0 && (
            <li className="m-auto max-w-[34ch] text-center text-[15px] text-muted">
              {seller ? "No messages yet." : `Ask ${chat.brandName} about a product or an order.`}
            </li>
          )}
          {messages?.map((message) => {
            const mine = message.senderId === uid;
            return (
              <li key={message.id} className={clsx("flex max-w-[80%] flex-col", mine ? "self-end items-end" : "self-start items-start")}>
                <span className={clsx("rounded-2xl px-4 py-2.5 text-base leading-snug break-words whitespace-pre-wrap", mine ? "rounded-br-sm bg-violet text-white" : "rounded-bl-sm bg-mist text-ink")}>
                  {message.text}
                </span>
                <span className="px-1 pt-0.5 text-xs text-muted">{timeAgo(message.createdAt)}</span>
              </li>
            );
          })}
          <li ref={end} aria-hidden />
        </ul>
        <form onSubmit={send} className="flex flex-col gap-2 border-t border-line p-3">
          <FormAlert message={error} />
          <div className="flex gap-2">
            <input
              value={text}
              maxLength={1000}
              onChange={(event) => setText(event.target.value)}
              aria-label="Message"
              placeholder="Write a message"
              className="h-11 min-w-0 flex-1 rounded-(--radius-field) bg-white px-4 text-[15px] ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-spark"
            />
            <Button type="submit" size="sm" className="!h-11" disabled={!text.trim()} loading={sending} loadingLabel="Sending" leading={<Icon name="send" className="size-[18px]" />}>
              Send
            </Button>
          </div>
        </form>
      </section>
      <ReportDialog
        open={reporting}
        onClose={() => setReporting(false)}
        targetType={seller ? "user" : "brand"}
        targetId={seller ? chat.shopperId : chat.brandId}
        targetLabel={otherName(chat, uid)}
      />
    </div>
  );
}
