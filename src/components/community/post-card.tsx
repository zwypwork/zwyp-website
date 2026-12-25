"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { ListingPhoto } from "@/components/market/listing-photo";
import { Avatar } from "@/components/ui/avatar";
import { hasLiked, likePost } from "@/lib/firebase/community";
import { countOf, timeAgo } from "@/lib/market/format";
import { rememberReturnTo } from "@/lib/navigation/return-to";
import { useProfile, useSessionStatus } from "@/stores/session-store";
import type { Post } from "@/types/shop";
import { AttachedItemLink } from "./attached-item";

/** Someone's post, with any items they put in it or the thing they bought. */
export function PostCard({ post, open }: { post: Post; /** On its own page, so nothing links to it. */ open?: boolean }) {
  const { bought } = post;
  const photo = post.photo ?? bought?.photo ?? null;
  const body = (
    <>
      {photo && <ListingPhoto src={photo} alt={bought?.title ?? `Photo from ${post.authorName}`} width={620} ratio={4 / 3} className="mb-4 w-full rounded-xl" />}
      <p className="max-w-[65ch] text-[1.0625rem] leading-relaxed break-words sm:text-lg sm:leading-relaxed whitespace-pre-line text-ink">{post.text}</p>
    </>
  );
  return (
    <article className="post">
      <Link href={`/members/${post.authorId}`} className="mb-4 flex w-fit items-center gap-3">
        <Avatar name={post.authorName} src={post.authorPhoto} size={42} />
        <span className="flex flex-col leading-snug">
          <span className="font-semibold text-ink">{post.authorName}</span>
          <span className="text-[13px] text-muted">{timeAgo(post.createdAt)}</span>
        </span>
      </Link>
      {open ? body : <Link href={`/community/${post.id}`}>{body}</Link>}
      {post.items.length > 0 && (
        <ul aria-label="Items in this post" className="mt-4 flex flex-col gap-2">
          {post.items.map((item) => (
            <li key={item.id}>
              <AttachedItemLink item={item} />
            </li>
          ))}
        </ul>
      )}
      {bought && (
        <Link href={`/shop/products/${bought.id}`} className="row-card mt-4 !p-3 text-[15px] [--edge:var(--color-rani)]">
          <Icon name="bag" className="text-violet" />
          <span className="min-w-0 flex-1 truncate">
            <span className="font-semibold text-ink">{bought.title}</span>
            <span className="text-muted"> from {bought.brandName}</span>
          </span>
          {bought.usedCoins && <span className="shrink-0 text-[13px] font-semibold text-[#8a4b00]">Used coins</span>}
        </Link>
      )}
      <div className="-mx-2 mt-3 flex items-center gap-1 text-[15px] font-semibold">
        <LikeButton post={post} />
        <Link href={`/community/${post.id}`} className="flex h-10 items-center gap-2 rounded-xl px-2.5 text-muted hover:bg-mist hover:text-ink-violet">
          <Icon name="chat" />
          {countOf(post.comments, "comment")}
        </Link>
      </div>
    </article>
  );
}

function LikeButton({ post }: { post: Post }) {
  const uid = useProfile()?.uid;
  const visitor = useSessionStatus() === "signedOut";
  const [liked, setLiked] = useState<boolean | null>(null);
  // Whether the live count already includes a change made here.
  const [change, setChange] = useState<{ from: number; by: number } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    hasLiked(post.id, uid).then(
      (value) => active && setLiked(value),
      () => active && setLiked(false),
    );
    return () => {
      active = false;
    };
  }, [post.id, uid]);

  async function toggle() {
    const next = !liked;
    setLiked(next);
    setChange({ from: post.likes, by: next ? 1 : -1 });
    setBusy(true);
    try {
      await likePost(post.id, next);
    } catch (error) {
      console.warn("Like not saved", error);
      setLiked(!next);
    } finally {
      setChange(null);
      setBusy(false);
    }
  }

  const look = "flex h-10 items-center gap-2 rounded-xl px-2.5 hover:bg-mist";
  if (visitor) {
    return (
      <Link href="/sign-in" onClick={() => rememberReturnTo(`/community/${post.id}`)} title="Sign in to like this" className={clsx(look, "text-muted hover:text-ink-violet")}>
        <Icon name="heart" />
        {countOf(post.likes, "like")}
      </Link>
    );
  }

  const likes = Math.max(0, change && change.from === post.likes ? post.likes + change.by : post.likes);
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={liked === null || busy}
      aria-pressed={liked ?? false}
      className={clsx(look, liked ? "text-[#d6296f]" : "text-muted hover:text-ink-violet")}
    >
      <Icon name="heart" className={clsx("transition-transform duration-500 ease-(--ease-settle)", liked && "scale-115 -rotate-12 [&_path]:fill-current")} />
      {countOf(likes, "like")}
    </button>
  );
}
