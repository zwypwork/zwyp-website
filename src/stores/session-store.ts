import { create } from "zustand";
import type { SessionUser, UserProfile } from "@/types/user";

/**
 * Where the visitor is in their journey:
 * - initializing: auth or profile still loading
 * - signedOut: no account session
 * - onboarding: signed in, profile not finished yet. They can browse and use
 *   the app; listing and responding ask them to finish setup first.
 * - ready: signed in with a completed profile
 */
export type SessionStatus = "initializing" | "signedOut" | "onboarding" | "ready";

type SessionState = {
  authResolved: boolean;
  user: SessionUser | null;
  /** `undefined` while loading, `null` when the document doesn't exist yet. */
  profile: UserProfile | null | undefined;
  setUser: (user: SessionUser | null) => void;
  setProfile: (profile: UserProfile | null | undefined) => void;
};

export const useSessionStore = create<SessionState>()((set) => ({
  authResolved: false,
  user: null,
  profile: undefined,
  setUser: (user) => set({ user, authResolved: true, profile: user ? undefined : null }),
  setProfile: (profile) => set({ profile }),
}));

export function deriveStatus(state: Pick<SessionState, "authResolved" | "user" | "profile">): SessionStatus {
  if (!state.authResolved) return "initializing";
  if (!state.user) return "signedOut";
  if (state.profile === undefined) return "initializing";
  if (!state.profile?.onboarding.completed) return "onboarding";
  return "ready";
}

export const useSessionStatus = () => useSessionStore(deriveStatus);
export const useSessionUser = () => useSessionStore((state) => state.user);
export const useProfile = () => useSessionStore((state) => state.profile ?? null);

/** Landing route for each status. Members open on the items. */
export const STATUS_HOME: Record<Exclude<SessionStatus, "initializing">, string> = {
  signedOut: "/sign-in",
  onboarding: "/feed",
  ready: "/feed",
};

/** Signed in, whether or not the profile is finished. */
export const MEMBER_STATUSES: SessionStatus[] = ["onboarding", "ready"];
