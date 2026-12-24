import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { adminDb } from "./firebase-admin";
import { member, Refused, slowDown } from "./market";
import { alertOnce, hasBlocked } from "./push";

const postRef = (id: string) => adminDb().doc(`posts/${id}`);

/** Shares a delivered order. One post per order, so the post takes the order's id. */
export async function sharePurchase(uid: string, orderId: string, text: string, photo: string | null) {
  const me = await member(uid);
  await slowDown(uid, "post", 10, 60);
  const orderRef = adminDb().doc(`orders/${orderId}`);
  await adminDb().runTransaction(async (transaction) => {
    const order = (await transaction.get(orderRef)).data();
    if (!order || order.buyerId !== uid) throw new Refused("That order isn't yours.", 403);
    if (order.status !== "delivered") throw new Refused("You can share an order once it arrives.");
    if (order.posted) throw new Refused("You've already shared this order.");
    transaction.create(postRef(orderId), {
      authorId: uid,
      author: { displayName: me.displayName, photoUrl: me.photoUrl },
      product: { id: order.product.id, title: order.product.title, photo: order.product.photo },
      brandId: order.brandId,
      brandName: order.brandName,
      usedCoins: order.coinsUsed > 0,
      text,
      photo,
      likes: 0,
      comments: 0,
      status: "live",
      createdAt: Timestamp.now(),
    });
    transaction.update(orderRef, { posted: true });
  });
  return { id: orderId };
}

export async function likePost(uid: string, postId: string, liked: boolean) {
  await slowDown(uid, "like", 120, 10);
  const likeRef = postRef(postId).collection("likes").doc(uid);
  await adminDb().runTransaction(async (transaction) => {
    const [post, like] = await transaction.getAll(postRef(postId), likeRef);
    if (post.get("status") !== "live") throw new Refused("This post isn't available any more.");
    if (like.exists === liked) return;
    if (liked) transaction.create(likeRef, { uid, at: Timestamp.now() });
    else transaction.delete(likeRef);
    transaction.update(post.ref, { likes: FieldValue.increment(liked ? 1 : -1) });
  });
  return { liked };
}

export async function addComment(uid: string, postId: string, text: string) {
  const me = await member(uid);
  await slowDown(uid, "comment", 20, 5);
  const post = await postRef(postId).get();
  if (post.get("status") !== "live") throw new Refused("This post isn't available any more.");
  const authorId = post.get("authorId") as string;
  if (await hasBlocked(authorId, uid)) throw new Refused("You can't comment on this post.");
  const ref = post.ref.collection("comments").doc();
  const batch = adminDb().batch();
  batch.create(ref, { authorId: uid, author: { displayName: me.displayName, photoUrl: me.photoUrl }, text, status: "live", createdAt: Timestamp.now() });
  batch.update(post.ref, { comments: FieldValue.increment(1) });
  await batch.commit();
  if (authorId !== uid) {
    await alertOnce(authorId, `comment_${ref.id}`, uid, {
      type: "post_comment",
      title: `${me.displayName} commented on your post`,
      body: text,
      link: `/community/${postId}`,
    });
  }
  return { id: ref.id };
}

/** Takes down the member's own post, or their own comment on any post. */
export async function removeMine(uid: string, postId: string, commentId: string | null) {
  const target = commentId ? postRef(postId).collection("comments").doc(commentId) : postRef(postId);
  await adminDb().runTransaction(async (transaction) => {
    const doc = await transaction.get(target);
    if (!doc.exists || doc.get("authorId") !== uid) throw new Refused("That isn't yours to delete.", 403);
    if (doc.get("status") !== "live") return;
    transaction.update(target, { status: "removed" });
    if (commentId) transaction.update(postRef(postId), { comments: FieldValue.increment(-1) });
  });
  return { ok: true };
}
