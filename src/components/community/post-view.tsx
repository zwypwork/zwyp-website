"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Dialog } from "@/components/market/dialog";
import { useLive } from "@/components/market/hooks";
import { BackLink, EmptyState, PageLoader } from "@/components/market/page-bits";
import { ReportDialog } from "@/components/market/report-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { addComment, removeMine, subscribeComments, subscribePost } from "@/lib/firebase/community";
import { countOf, timeAgo } from "@/lib/market/format";
import { rememberReturnTo } from "@/lib/navigation/return-to";
import { useBlocked, useMyListings } from "@/stores/market-store";
import { useProfile, useSessionStatus } from "@/stores/session-store";
import type { Post, PostComment } from "@/types/shop";
import { AttachedItemLink } from "./attached-item";
import { ItemPicker } from "./item-picker";
import { PostCard } from "./post-card";

type Target = { type: "post" | "comment"; id: string; label: string; commentId: string | null };

/** One post with its comments. */
export function PostView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const profile = useProfile();
  const status = useSessionStatus();
  const post = useLive<Post | null>(id, subscribePost, null);
  const comments = useLive<PostComment[]>(post ? id : null, subscribeComments, []);
  const blocked = useBlocked();
  const [text, setText] = useState("");
  // The item going with the comment, and the one being chosen in the dialog.
  const [item, setItem] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const attached = useMyListings()?.find((listing) => listing.id === item);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reporting, setReporting] = useState<Target | null>(null);
  const [deleting, setDeleting] = useState<Target | null>(null);

  if (post === undefined || status === "initializing") return <PageLoader label="Loading post" />;
  if (!post || blocked.has(post.authorId)) {
    return (
      <>
        <BackLink href="/community" label="Community" />
        <EmptyState title="This post isn't available" body="It may have been deleted." />
      </>
    );
  }
  const shown = (comments ?? []).filter((comment) => !blocked.has(comment.authorId));

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError(null);
    try {
      await addComment(id, text.trim(), item);
      setText("");
      setItem(null);
    } catch (cause) {
      setError(problem(cause));
    } finally {
      setSending(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    setSending(true);
    setError(null);
    try {
      await removeMine(id, deleting.commentId);
      setDeleting(null);
      if (!deleting.commentId) router.replace("/community");
    } catch (cause) {
      setError(problem(cause));
    } finally {
      setSending(false);
    }
  }

  const act = (authorId: string, target: Target) =>
    !profile ? null : authorId === profile.uid ? (
      <button type="button" onClick={() => setDeleting(target)} className="text-[13px] font-semibold text-muted hover:text-danger">
        Delete
      </button>
    ) : (
      <button type="button" onClick={() => setReporting(target)} className="text-[13px] font-semibold text-muted hover:text-danger">
        Report
      </button>
    );

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="flex items-baseline justify-between">
        <BackLink href="/community" label="Community" />
        {act(post.authorId, { type: "post", id, label: `${post.authorName}'s post`, commentId: null })}
      </div>
      <PostCard post={post} open />

      <section aria-labelledby="comments-heading" className="mt-8 flex flex-col gap-5">
        <h2 id="comments-heading" className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
          {shown.length ? countOf(shown.length, "comment") : "Comments"}
        </h2>
        {shown.length > 0 && (
          <ul className="flex flex-col gap-5">
            {shown.map((comment) => (
              <li key={comment.id} className="flex gap-3">
                <Link href={`/members/${comment.authorId}`} className="h-fit">
                  <Avatar name={comment.authorName} src={comment.authorPhoto} size={36} />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
                    <span className="font-semibold text-ink">{comment.authorName}</span>
                    <span className="text-[13px] text-muted">{timeAgo(comment.createdAt)}</span>
                    {act(comment.authorId, { type: "comment", id: `${id}_${comment.id}`, label: `${comment.authorName}'s comment`, commentId: comment.id })}
                  </p>
                  <p className="text-[15px] leading-relaxed break-words whitespace-pre-line text-ink/85">{comment.text}</p>
                  {comment.item && (
                    <div className="mt-2">
                      <AttachedItemLink item={comment.item} />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {!profile ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
            <p className="text-[15px] text-ink">Sign in to comment or offer one of your items.</p>
            <Link href="/sign-in" onClick={() => rememberReturnTo(`/community/${id}`)} className={buttonStyles("primary", "sm")}>
              Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={send} className="flex flex-col gap-2">
            {!deleting && <FormAlert message={error} />}
            <div className="flex gap-2">
              <input
                value={text}
                maxLength={400}
                onChange={(event) => setText(event.target.value)}
                aria-label="Add a comment"
                placeholder="Add a comment"
                className="h-12 min-w-0 flex-1 rounded-(--radius-field) bg-white px-4 text-[15px] ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-spark"
              />
              <Button type="submit" size="sm" className="!h-12" disabled={!text.trim()} loading={sending && !deleting} loadingLabel="Posting" leading={<Icon name="send" className="size-[18px]" />}>
                Post
              </Button>
            </div>
            <div className="flex min-w-0 items-center gap-3 text-sm">
              {attached && <span className="min-w-0 truncate text-ink">With {attached.title}</span>}
              <button type="button" onClick={() => setPicking(true)} className="flex h-10 shrink-0 items-center gap-1.5 font-semibold text-violet hover:underline">
                <Icon name="tag" className="size-[18px]" />
                {attached ? "Change" : "Add one of your items"}
              </button>
              {attached && (
                <button type="button" onClick={() => setItem(null)} className="h-10 shrink-0 font-semibold text-muted hover:text-danger">
                  Remove
                </button>
              )}
            </div>
          </form>
        )}
      </section>

      <Dialog open={picking} onClose={() => setPicking(false)} title="Add one of your items">
        <ItemPicker label="People can tap it to see the item." max={1} chosen={item ? [item] : []} onChange={([next = null]) => setItem(next)} />
        <Button onClick={() => setPicking(false)} className="sm:self-end">
          Done
        </Button>
      </Dialog>
      <Dialog open={deleting !== null} onClose={() => setDeleting(null)} title={deleting?.commentId ? "Delete this comment?" : "Delete this post?"}>
        <p className="text-[15px] text-ink/85">
          {deleting?.commentId ? "Nobody will see it any more." : `It goes from Community with its comments.${post.bought ? " You can't share the same order again." : ""}`}
        </p>
        <FormAlert message={error} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setDeleting(null)}>
            Keep it
          </Button>
          <Button onClick={remove} loading={sending} variant="danger">
            Delete
          </Button>
        </div>
      </Dialog>
      <ReportDialog
        open={reporting !== null}
        onClose={() => setReporting(null)}
        targetType={reporting?.type ?? "post"}
        targetId={reporting?.id ?? id}
        targetLabel={reporting?.label ?? ""}
      />
    </div>
  );
}
