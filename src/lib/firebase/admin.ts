import { collection, doc, getDoc, limit, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import type { Report } from "@/types/market";
import { firebase } from "./client";
import { toDate } from "./convert";

/** Admins are listed in `admins/{uid}`, added by hand in the Firebase console. */
export async function checkIsAdmin(uid: string) {
  try {
    return (await getDoc(doc(firebase().db, "admins", uid))).exists();
  } catch {
    return false;
  }
}

export function subscribeReports(onChange: (reports: Report[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(firebase().db, "reports"), orderBy("createdAt", "desc"), limit(200)),
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            reporterId: data.reporterId,
            targetType: data.targetType,
            targetId: data.targetId,
            targetLabel: data.targetLabel,
            reason: data.reason,
            details: data.details ?? null,
            status: data.status,
            createdAt: toDate(data.createdAt),
          };
        }),
      ),
    onError,
  );
}

export async function setReportStatus(id: string, status: "resolved" | "dismissed") {
  await updateDoc(doc(firebase().db, "reports", id), { status });
}
