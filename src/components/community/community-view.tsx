"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { subscribePosts } from "@/lib/firebase/community";
import { useBlocked } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Post } from "@/types/shop";
import { PostCard } from "./post-card";

const PAGE = 15;

/** Things members bought in the Shop, newest first. */
export function CommunityView() {
  const uid = useProfile()?.uid;
  const blocked = useBlocked();
  const [count, setCount] = useState(PAGE);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!uid) return;
    return subscribePosts(
      count,
      (items) => {
        setPosts(items);
        setFailed(false);
      },
      (error) => {
        console.error("Posts not loaded", error);
        setFailed(true);
      },
    );
  }, [uid, count]);

  const shown = posts?.filter((post) => !blocked.has(post.authorId));
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="Community">
        <Link href="/community/share" className={buttonStyles("primary", "sm")}>
          <Icon name="camera" className="size-[18px]" />
          Share a purchase
        </Link>
      </PageTitle>
      {failed ? (
        <EmptyState title="Posts didn't load" body="Check your connection, then reload the page." />
      ) : !shown ? (
        <PageLoader label="Loading posts" />
      ) : shown.length === 0 ? (
        <EmptyState
          title="No posts yet"
          body="When someone buys from the Shop, they can show what they got here."
          action={
            <Link href="/shop" className={buttonStyles("secondary", "sm")}>
              Go to the Shop
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          {shown.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          {posts!.length >= count && (
            <Button variant="secondary" onClick={() => setCount(count + PAGE)} className="self-center">
              Show more
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
