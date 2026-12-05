import { Timestamp } from "firebase/firestore";

/** Firestore timestamp to Date; `null` for missing or pending server values. */
export function toDate(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null;
}
