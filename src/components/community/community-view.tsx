"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { subscribePosts } from "@/lib/firebase/community";
import { useBlocked } from "@/stores/market-store";
import { useSessionStatus } from "@/stores/session-store";
import type { Post } from "@/types/shop";
import { PostCard } from "./post-card";

const PAGE = 15;

/** What members posted, newest first. */
export function CommunityView() {
  // Visitors can read too, once it's known who is here.
  const known = useSessionStatus() !== "initializing";
  const blocked = useBlocked();
  const [count, setCount] = useState(PAGE);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!known) return;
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
  }, [known, count]);

  const shown = posts?.filter((post) => !blocked.has(post.authorId));
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="Community" tone="sky" narrow note="Ask for things, show what you have, and tell people how it went.">
        <Link href="/community/share" className={buttonStyles("inverse", "sm")}>
          <Icon name="pencil" className="size-[18px]" />
          Write a post
        </Link>
      </PageTitle>
      {failed ? (
        <EmptyState title="Posts didn't load" body="Check your connection, then reload the page." />
      ) : !shown ? (
        <PageLoader label="Loading posts" />
      ) : shown.length === 0 ? (
        <EmptyState
          title="No posts yet"
          body="Say what you're looking for, or show what you have to swap or give away."
          action={
            <Link href="/community/share" className={buttonStyles("secondary", "sm")}>
              Write the first post
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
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
