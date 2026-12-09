import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  GoogleAuthProvider,
  OAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updateProfile,
  type AuthProvider,
} from "firebase/auth";
import { firebase } from "./client";

export type SocialProvider = "google" | "apple";

function providerFor(kind: SocialProvider): AuthProvider {
  if (kind === "google") {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return provider;
  }
  const provider = new OAuthProvider("apple.com");
  provider.addScope("email");
  provider.addScope("name");
  return provider;
}

/**
 * The name typed on the sign-up form. The account exists a moment before its
 * name is saved, so the starter profile reads it from here instead.
 */
let signUpName: string | null = null;

export function pendingSignUpName() {
  return signUpName;
}

export async function signUpWithEmail(name: string, email: string, password: string) {
  const { auth } = firebase();
  signUpName = name.trim() || null;
  const credential = await createUserWithEmailAndPassword(auth, email, password).catch((error) => {
    signUpName = null;
    throw error;
  });
  // Stored on the auth account so onboarding can prefill the name.
  await updateProfile(credential.user, { displayName: name });
  // Confirms the address belongs to them; a failure here shouldn't block sign-up.
  sendEmailVerification(credential.user).catch((error) => console.warn("Verification email failed", error));
  return credential.user;
}

export async function signInWithEmail(email: string, password: string) {
  const { auth } = firebase();
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

/** Opens the provider popup, falling back to a full-page redirect if popups are blocked. */
export async function signInWithSocial(kind: SocialProvider) {
  const { auth } = firebase();
  const provider = providerFor(kind);
  try {
    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  } catch (error) {
    if (error instanceof FirebaseError && error.code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw error;
  }
}

export async function sendPasswordReset(email: string) {
  const { auth } = firebase();
  await sendPasswordResetEmail(auth, email);
}

export async function signOut() {
  const { auth } = firebase();
  await firebaseSignOut(auth);
}

/** Errors the user caused by closing a popup; these should not show a message. */
export function isCancelledSignIn(error: unknown) {
  return (
    error instanceof FirebaseError &&
    ["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"].includes(error.code)
  );
}

const AUTH_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match. Check them and try again.",
  "auth/wrong-password": "That email and password don't match. Check them and try again.",
  "auth/user-not-found": "No account uses that email. Create one instead.",
  "auth/email-already-in-use": "An account already uses that email. Sign in instead.",
  "auth/weak-password": "Use at least 8 characters for your password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/too-many-requests": "Too many attempts. Wait a minute, then try again.",
  "auth/network-request-failed": "Can't reach Zwyp. Check your connection and try again.",
  "auth/account-exists-with-different-credential":
    "This email is linked to another sign-in method. Use the one you signed up with.",
  "auth/operation-not-allowed": "This sign-in method isn't available right now. Try another one.",
  "auth/user-disabled": "This account has been suspended. Contact support if you think that's a mistake.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
  "auth/unauthorized-domain": "Sign-in isn't allowed from this address yet.",
};

/** Maps Firebase errors to messages that tell the user what to do next. */
export function authErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError && AUTH_MESSAGES[error.code]) {
    return AUTH_MESSAGES[error.code];
  }
  return "Something went wrong signing you in. Try again.";
}
