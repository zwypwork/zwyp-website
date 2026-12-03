"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { useEffect, type ReactNode } from "react";
import { firebase } from "@/lib/firebase/client";
import { subscribeToProfile } from "@/lib/firebase/users";
import { useSessionStore } from "@/stores/session-store";
import type { SessionUser } from "@/types/user";

function toSessionUser(user: User): SessionUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoUrl: user.photoURL,
    providers: user.providerData.map((provider) => provider.providerId),
  };
}

/** Keeps the session store in sync with Firebase Auth and the user's profile document. */
export function SessionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const { auth } = firebase();
    const { setUser, setProfile } = useSessionStore.getState();
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;
      setUser(user ? toSessionUser(user) : null);
      if (!user) return;

      unsubscribeProfile = subscribeToProfile(user.uid, setProfile, (error) => {
        console.error("Profile subscription failed", error);
        setProfile(null);
      });
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, []);

  return children;
}
