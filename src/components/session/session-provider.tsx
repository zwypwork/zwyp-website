"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { useEffect, type ReactNode } from "react";
import { pendingSignUpName } from "@/lib/firebase/auth";
import { firebase } from "@/lib/firebase/client";
import { createProfile, subscribeToProfile } from "@/lib/firebase/users";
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

/** A name for the starter profile: the name just typed at sign-up, the sign-in name, else the start of the email. */
function starterName(user: SessionUser) {
  const fromAuth = (pendingSignUpName() ?? user.displayName)?.trim().slice(0, 40);
  if (fromAuth && fromAuth.length >= 2) return fromAuth;
  const fromEmail = user.email?.split("@")[0]?.replace(/[._-]+/g, " ").trim().slice(0, 40);
  if (fromEmail && fromEmail.length >= 2) return fromEmail;
  return "Zwyp member";
}

/**
 * Keeps the session store in sync with Firebase Auth and the user's profile
 * document. A member who signs in for the first time gets a starter profile
 * straight away, so they can browse at once and finish setup later.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const { auth } = firebase();
    const { setUser, setProfile } = useSessionStore.getState();
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;
      const sessionUser = user ? toSessionUser(user) : null;
      setUser(sessionUser);
      if (!sessionUser) return;

      let creating = false;
      unsubscribeProfile = subscribeToProfile(
        sessionUser.uid,
        (profile, confirmed) => {
          if (profile) {
            setProfile(profile);
            return;
          }
          // Only the server can say the profile is missing; the cache may just be empty.
          if (!confirmed || creating) return;
          creating = true;
          createProfile(sessionUser, { displayName: starterName(sessionUser), photoUrl: sessionUser.photoUrl, bio: null }).catch(
            (error) => {
              console.error("Starter profile not created", error);
              setProfile(null);
            },
          );
        },
        (error) => {
          console.error("Profile subscription failed", error);
          setProfile(null);
        },
      );
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, []);

  return children;
}
