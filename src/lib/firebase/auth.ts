import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  GoogleAuthProvider,
  OAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updateProfile,
  type AuthProvider,
} from "firebase/auth";
import { clearIndexedDbPersistence, terminate } from "firebase/firestore";
import { clearReturnTo } from "@/lib/navigation/return-to";
import { turnOffPush } from "./browser-push";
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

/**
 * The full-page redirect only works when Firebase's sign-in pages are served
 * from this site's own address. Browsers now keep a site's storage apart from
 * other sites, so a redirect through the project's firebaseapp.com address
 * comes back signed out.
 */
function redirectWorks() {
  const { auth } = firebase();
  return typeof window !== "undefined" && auth.config.authDomain === window.location.host;
}

/** Zwyp opened from the home screen on an iPhone or iPad, where popups open outside the app. */
function iosHomeScreenApp() {
  return typeof navigator !== "undefined" && "standalone" in navigator && (navigator as { standalone?: boolean }).standalone === true;
}

/**
 * Opens the provider popup. Where a popup can't work (blocked, or the home
 * screen app on iOS) it uses a full-page redirect, but only when that redirect
 * can actually finish; otherwise it explains what to do.
 */
export async function signInWithSocial(kind: SocialProvider) {
  const { auth } = firebase();
  const provider = providerFor(kind);
  if (iosHomeScreenApp() && redirectWorks()) {
    await signInWithRedirect(auth, provider);
    return null;
  }
  try {
    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  } catch (error) {
    if (error instanceof FirebaseError && error.code === "auth/popup-blocked" && redirectWorks()) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw error;
  }
}

/** Surfaces an error from a redirect sign-in that came back to this page. */
export async function finishRedirectSignIn() {
  const { auth } = firebase();
  await getRedirectResult(auth);
}

/**
 * Apps that open links in their own browser (Instagram, Facebook, LinkedIn,
 * Snapchat, TikTok, Line and others). Google refuses to sign in there.
 */
export function inAppBrowserName(): string | null {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent;
  const apps: [RegExp, string][] = [
    [/Instagram/i, "Instagram"],
    [/FBAN|FBAV|FB_IAB|FBIOS/i, "Facebook"],
    [/LinkedInApp/i, "LinkedIn"],
    [/Snapchat/i, "Snapchat"],
    [/musical_ly|BytedanceWebview|TikTok/i, "TikTok"],
    [/\bLine\//i, "Line"],
    [/Twitter/i, "X"],
    [/Pinterest/i, "Pinterest"],
  ];
  for (const [pattern, name] of apps) if (pattern.test(ua)) return name;
  // Android WebViews mark themselves with "; wv)".
  if (/Android.*; wv\)/i.test(ua)) return "this app";
  return null;
}

export async function sendPasswordReset(email: string) {
  const { auth } = firebase();
  await sendPasswordResetEmail(auth, email);
}

/** Signs out and opens `next`. */
export async function signOut(next = "/sign-in") {
  const { auth } = firebase();
  // While still signed in: only the owner may remove this browser.
  await turnOffPush().catch((error) => console.warn("Notifications not turned off", error));
  await firebaseSignOut(auth);
  await forgetThisDevice(next);
}

/**
 * Removes the copy of the member's deals, chats and orders kept in this
 * browser, and starts the page afresh so nothing of theirs stays in memory for
 * the next person. Another open Zwyp tab can hold on to the stored copy.
 */
async function forgetThisDevice(next: string) {
  const { db } = firebase();
  try {
    await terminate(db);
    await clearIndexedDbPersistence(db);
  } catch (error) {
    console.warn("Saved copy not cleared", error);
  }
  // The next person starts on their own home screen, not where this one was.
  clearReturnTo();
  window.location.replace(next);
}

/** A second click while a popup was already open; nothing to tell the user. */
export function isCancelledSignIn(error: unknown) {
  return error instanceof FirebaseError && ["auth/cancelled-popup-request"].includes(error.code);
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
  "auth/popup-blocked":
    "Your browser blocked the Google window. Allow pop-ups for zwyp.in and try again, or sign in with email.",
  "auth/popup-closed-by-user": "The Google window closed before sign-in finished. Try again.",
  "auth/user-cancelled": "Sign-in was cancelled. Try again when you're ready.",
  "auth/web-storage-unsupported":
    "Your browser is blocking the storage sign-in needs. Turn off private mode or allow site data for zwyp.in.",
  "auth/internal-error": "Google sign-in didn't finish. Try again, or sign in with email.",
  "auth/unauthorized-domain": "Sign-in isn't allowed from this address yet.",
};

/** Maps Firebase errors to messages that tell the user what to do next. */
export function authErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError && AUTH_MESSAGES[error.code]) {
    return AUTH_MESSAGES[error.code];
  }
  return "Something went wrong signing you in. Try again.";
}
