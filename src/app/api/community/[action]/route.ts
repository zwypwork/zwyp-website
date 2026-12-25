import { z } from "zod";
import { addComment, likePost, createPost, removeMine } from "@/lib/server/community";
import { memberRoute } from "@/lib/server/member-route";
import { routes } from "@/lib/server/member-routes";
import { idShape, photoShape, words } from "@/lib/validation/shapes";
import { MAX_POST_ITEMS } from "@/types/shop";

export const POST = routes({
  post: memberRoute(
    z.object({
      text: words(3, 600),
      photo: photoShape.nullable(),
      listingIds: z.array(idShape).max(MAX_POST_ITEMS).default([]),
      orderId: idShape.nullable().default(null),
    }),
    createPost,
  ),
  like: memberRoute(z.object({ id: idShape, liked: z.boolean() }), (uid, body) => likePost(uid, body.id, body.liked)),
  comment: memberRoute(z.object({ id: idShape, text: words(1, 400), listingId: idShape.nullable().default(null) }), (uid, body) =>
    addComment(uid, body.id, body.text, body.listingId),
  ),
  remove: memberRoute(z.object({ id: idShape, commentId: idShape.nullable() }), (uid, body) => removeMine(uid, body.id, body.commentId)),
});
