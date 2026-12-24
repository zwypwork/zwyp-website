"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { ListingPhoto } from "@/components/market/listing-photo";
import { Avatar } from "@/components/ui/avatar";
import { hasLiked, likePost } from "@/lib/firebase/community";
import { countOf, timeAgo } from "@/lib/market/format";
import { useProfile } from "@/stores/session-store";
import type { Post } from "@/types/shop";

/** What someone bought and what they think of it. */
export function PostCard({ post, open }: { post: Post; /** On its own page, so nothing links to it. */ open?: boolean }) {
  const photo = post.photo ?? post.product.photo;
  const body = (
    <>
      {photo && <ListingPhoto src={photo} alt={post.product.title} width={620} ratio={4 / 3} className="w-full rounded-[14px]" />}
      <p className="mt-4 max-w-[65ch] text-base leading-relaxed whitespace-pre-line text-ink">{post.text}</p>
    </>
  );
  return (
    <article className="surface rounded-[20px] p-4 ring-1 ring-white sm:p-6">
      <Link href={`/members/${post.authorId}`} className="mb-4 flex w-fit items-center gap-3">
        <Avatar name={post.authorName} src={post.authorPhoto} size={42} />
        <span className="flex flex-col leading-snug">
          <span className="font-semibold text-ink">{post.authorName}</span>
          <span className="text-[13px] text-muted">{timeAgo(post.createdAt)}</span>
        </span>
      </Link>
      {open ? body : <Link href={`/community/${post.id}`}>{body}</Link>}
      <Link href={`/shop/products/${post.product.id}`} className="mt-4 flex items-center gap-3 rounded-xl bg-mist/60 p-3 text-[15px] hover:bg-mist">
        <Icon name="bag" className="text-violet" />
        <span className="min-w-0 flex-1 truncate">
          <span className="font-semibold text-ink">{post.product.title}</span>
          <span className="text-muted"> from {post.brandName}</span>
        </span>
        {post.usedCoins && <span className="shrink-0 text-[13px] font-semibold text-[#8a5a00]">Used coins</span>}
      </Link>
      <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
        <LikeButton post={post} />
        <Link href={`/community/${post.id}`} className="flex h-10 items-center gap-2 rounded-lg px-3 text-muted hover:bg-mist hover:text-ink-violet">
          <Icon name="chat" />
          {countOf(post.comments, "comment")}
        </Link>
      </div>
    </article>
  );
}

function LikeButton({ post }: { post: Post }) {
  const uid = useProfile()?.uid;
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

  const likes = Math.max(0, change && change.from === post.likes ? post.likes + change.by : post.likes);
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={liked === null || busy}
      aria-pressed={liked ?? false}
      className={clsx("flex h-10 items-center gap-2 rounded-lg px-3 hover:bg-mist", liked ? "text-violet" : "text-muted hover:text-ink-violet")}
    >
      <Icon name="heart" className={clsx(liked && "[&_path]:fill-current")} />
      {countOf(likes, "like")}
    </button>
  );
}
