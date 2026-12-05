import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import type { ReportReason, ReportTarget } from "@/types/market";
import { firebase } from "./client";

export const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: "scam", label: "Looks like a scam" },
  { id: "prohibited", label: "Item isn't allowed" },
  { id: "offensive", label: "Offensive or abusive" },
  { id: "no_show", label: "Didn't turn up or kept changing plans" },
  { id: "other", label: "Something else" },
];

type NewReport = {
  targetType: ReportTarget;
  targetId: string;
  targetLabel: string;
  reason: ReportReason;
  details: string | null;
};

export async function submitReport(reporterId: string, report: NewReport) {
  await addDoc(collection(firebase().db, "reports"), {
    ...report,
    targetLabel: report.targetLabel.slice(0, 120),
    details: report.details?.trim() ? report.details.trim().slice(0, 500) : null,
    reporterId,
    status: "open",
    createdAt: serverTimestamp(),
  });
}

function blockRef(uid: string, blockedUid: string) {
  return doc(firebase().db, "users", uid, "blocks", blockedUid);
}

export async function blockMember(uid: string, blockedUid: string) {
  await setDoc(blockRef(uid, blockedUid), { createdAt: serverTimestamp() });
}

export async function unblockMember(uid: string, blockedUid: string) {
  await deleteDoc(blockRef(uid, blockedUid));
}

/** IDs of members the signed-in member has blocked. */
export function subscribeBlocks(uid: string, onChange: (ids: Set<string>) => void, onError: (error: Error) => void) {
  return onSnapshot(
    collection(firebase().db, "users", uid, "blocks"),
    (snapshot) => onChange(new Set(snapshot.docs.map((item) => item.id))),
    onError,
  );
}
