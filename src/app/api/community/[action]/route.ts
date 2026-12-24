import { z } from "zod";
import { addComment, likePost, removeMine, sharePurchase } from "@/lib/server/community";
import { memberRoute } from "@/lib/server/member-route";
import { routes } from "@/lib/server/member-routes";
import { idShape, photoShape, words } from "@/lib/validation/shapes";

export const POST = routes({
  post: memberRoute(z.object({ orderId: idShape, text: words(3, 600), photo: photoShape.nullable() }), (uid, body) =>
    sharePurchase(uid, body.orderId, body.text, body.photo),
  ),
  like: memberRoute(z.object({ id: idShape, liked: z.boolean() }), (uid, body) => likePost(uid, body.id, body.liked)),
  comment: memberRoute(z.object({ id: idShape, text: words(1, 400) }), (uid, body) => addComment(uid, body.id, body.text)),
  remove: memberRoute(z.object({ id: idShape, commentId: idShape.nullable() }), (uid, body) => removeMine(uid, body.id, body.commentId)),
});
