import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import type { AppNotification, NotificationType } from "@/types/market";
import { firebase } from "./client";
import { toDate } from "./convert";
import { pushAlert } from "./push";

function notificationsCol(uid: string) {
  return collection(firebase().db, "users", uid, "notifications");
}

type NewNotification = {
  type: NotificationType;
  title: string;
  body: string;
  link: string;
};

/**
 * Leaves a notification for another member and rings their phone. Written by
 * the member who acted; a failure never blocks the action itself.
 */
export async function notify(toUid: string, fromUid: string, notification: NewNotification) {
  try {
    const ref = await addDoc(notificationsCol(toUid), {
      ...notification,
      title: notification.title.slice(0, 120),
      body: notification.body.slice(0, 300),
      fromUid,
      read: false,
      createdAt: serverTimestamp(),
    });
    void pushAlert(toUid, ref.id);
  } catch (error) {
    console.warn("Notification not sent", error);
  }
}

export function subscribeNotifications(
  uid: string,
  onChange: (items: AppNotification[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(notificationsCol(uid), orderBy("createdAt", "desc"), limit(60)),
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            type: data.type,
            title: data.title,
            body: data.body,
            link: data.link,
            fromUid: data.fromUid,
            read: data.read === true,
            createdAt: toDate(data.createdAt),
          };
        }),
      ),
    onError,
  );
}

export async function markNotificationRead(uid: string, id: string) {
  await updateDoc(doc(notificationsCol(uid), id), { read: true });
}

export async function markAllNotificationsRead(uid: string, items: AppNotification[]) {
  const unread = items.filter((item) => !item.read);
  if (unread.length === 0) return;
  const batch = writeBatch(firebase().db);
  for (const item of unread) batch.update(doc(notificationsCol(uid), item.id), { read: true });
  await batch.commit();
}
