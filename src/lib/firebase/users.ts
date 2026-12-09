import {
  doc,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import type { SessionUser, UserLocation, UserProfile, UserWants } from "@/types/user";
import { firebase } from "./client";

const USERS = "users";

function userRef(uid: string) {
  return doc(firebase().db, USERS, uid);
}

function accountRef(uid: string) {
  return doc(firebase().db, USERS, uid, "private", "account");
}

function toDate(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null;
}

/** Converts a raw Firestore document into a `UserProfile`, tolerating missing fields. */
function toProfile(uid: string, data: DocumentData): UserProfile {
  return {
    uid,
    displayName: data.displayName ?? "",
    photoUrl: data.photoUrl ?? null,
    bio: data.bio ?? null,
    location: data.location ?? null,
    wants: {
      categoryIds: data.wants?.categoryIds ?? [],
      keywords: data.wants?.keywords ?? [],
    },
    stats: {
      itemsListed: data.stats?.itemsListed ?? 0,
      swapsCompleted: data.stats?.swapsCompleted ?? 0,
    },
    onboarding: {
      completed: data.onboarding?.completed ?? false,
      completedAt: toDate(data.onboarding?.completedAt),
    },
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

/**
 * Streams the profile; emits `null` while the document does not exist yet.
 * `confirmed` is true when the server has answered, not just the on-device
 * cache, so a missing profile is really missing.
 */
export function subscribeToProfile(
  uid: string,
  onChange: (profile: UserProfile | null, confirmed: boolean) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    userRef(uid),
    { includeMetadataChanges: true },
    (snapshot) => onChange(snapshot.exists() ? toProfile(uid, snapshot.data()) : null, !snapshot.metadata.fromCache),
    onError,
  );
}

type BasicDetails = {
  displayName: string;
  photoUrl: string | null;
  bio: string | null;
};

/** Creates the public profile and the private account record in one batch. */
export async function createProfile(user: SessionUser, details: BasicDetails) {
  const batch = writeBatch(firebase().db);
  batch.set(userRef(user.uid), {
    uid: user.uid,
    displayName: details.displayName,
    photoUrl: details.photoUrl,
    bio: details.bio,
    location: null,
    wants: { categoryIds: [], keywords: [] },
    stats: { itemsListed: 0, swapsCompleted: 0 },
    onboarding: { completed: false, completedAt: null },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(accountRef(user.uid), {
    email: user.email,
    providers: user.providers,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}

type EditableFields = Partial<BasicDetails> & {
  location?: UserLocation | null;
  wants?: UserWants;
};

export async function updateProfileFields(uid: string, fields: EditableFields) {
  await updateDoc(userRef(uid), { ...fields, updatedAt: serverTimestamp() });
}

export async function completeOnboarding(uid: string) {
  await updateDoc(userRef(uid), {
    onboarding: { completed: true, completedAt: serverTimestamp() },
    updatedAt: serverTimestamp(),
  });
}
