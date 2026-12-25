import { collection, doc, getDoc, limit, onSnapshot, orderBy, query, where, type DocumentData } from "firebase/firestore";
import type { Post, PostComment } from "@/types/shop";
import { api } from "./api";
import { firebase } from "./client";
import { toDate } from "./convert";

function toPost(id: string, data: DocumentData): Post {
  return {
    id,
    authorId: data.authorId,
    authorName: data.author.displayName,
    authorPhoto: data.author.photoUrl ?? null,
    bought: data.product ? { ...data.product, brandName: data.brandName, usedCoins: data.usedCoins === true } : null,
    items: data.items ?? [],
    text: data.text,
    photo: data.photo ?? null,
    likes: data.likes ?? 0,
    comments: data.comments ?? 0,
    createdAt: toDate(data.createdAt),
  };
}

export function subscribePosts(count: number, onChange: (posts: Post[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(firebase().db, "posts"), where("status", "==", "live"), orderBy("createdAt", "desc"), limit(count)),
    (snapshot) => onChange(snapshot.docs.map((item) => toPost(item.id, item.data()))),
    onError,
  );
}

export function subscribePost(id: string, onChange: (post: Post | null) => void, onError: (error: Error) => void) {
  return onSnapshot(
    doc(firebase().db, "posts", id),
    (snapshot) => onChange(snapshot.exists() ? toPost(snapshot.id, snapshot.data()) : null),
    onError,
  );
}

export function subscribeComments(postId: string, onChange: (comments: PostComment[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(firebase().db, "posts", postId, "comments"), where("status", "==", "live"), orderBy("createdAt", "asc"), limit(200)),
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            authorId: data.authorId,
            authorName: data.author.displayName,
            authorPhoto: data.author.photoUrl ?? null,
            text: data.text,
            item: data.item ?? null,
            createdAt: toDate(data.createdAt),
          };
        }),
      ),
    onError,
  );
}

export const hasLiked = async (postId: string, uid: string) => (await getDoc(doc(firebase().db, "posts", postId, "likes", uid))).exists();

export type NewPost = { text: string; photo: string | null; /** Their own live items. */ listingIds: string[]; /** An order that has arrived. */ orderId: string | null };

export const createPost = (post: NewPost) => api<{ id: string }>("community/post", post);
export const likePost = (id: string, liked: boolean) => api("community/like", { id, liked });
export const addComment = (id: string, text: string, listingId: string | null = null) => api("community/comment", { id, text, listingId });
export const removeMine = (id: string, commentId: string | null = null) => api("community/remove", { id, commentId });
