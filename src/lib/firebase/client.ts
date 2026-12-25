import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  connectAuthEmulator,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
  type PopupRedirectResolver,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

const useEmulators = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";

/** Project used by the local emulators; "demo-" projects never reach real Firebase. */
const EMULATOR_PROJECT_ID = "demo-zwyp";

/** The live site serves Firebase's sign-in pages itself (see next.config.ts). */
const SITE_HOST = "zwyp.in";

/**
 * On zwyp.in, sign-in runs through the site's own address, so Google's popup
 * says "continue to zwyp.in". Everywhere else (previews, local) it uses the
 * project's firebaseapp.com address.
 */
function authDomain() {
  if (typeof window !== "undefined" && window.location.hostname === SITE_HOST) return SITE_HOST;
  return process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
}

const firebaseConfig: FirebaseOptions = useEmulators
  ? {
      apiKey: "demo-api-key",
      authDomain: `${EMULATOR_PROJECT_ID}.firebaseapp.com`,
      projectId: EMULATOR_PROJECT_ID,
      storageBucket: `${EMULATOR_PROJECT_ID}.appspot.com`,
      appId: "demo-app-id",
    }
  : {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: authDomain(),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

type FirebaseServices = {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
};

let services: FirebaseServices | null = null;

/**
 * Lazily initialises Firebase on the client. Must only be called from browser
 * code (effects, event handlers), never during server rendering.
 */
export function firebase(): FirebaseServices {
  if (services) return services;

  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = openAuth(app);
  const db = openFirestore(app);

  if (useEmulators) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }

  services = { app, auth, db };
  return services;
}

/** The parts of Firebase's popup helper used here. They aren't in its public types. */
type PopupHelper = { _initialize(auth: Auth): Promise<unknown> };

/**
 * Auth as `getAuth` sets it up, with one difference. On phones and in Safari,
 * `getAuth` first loads Google's sign-in scripts, and nothing on the site knows
 * who is here, or reads the database, until they arrive. That took seconds on
 * every page. Here they load only where someone can sign in (see
 * `warmUpPopups`), or when a popup or redirect needs them.
 */
function openAuth(app: FirebaseApp): Auth {
  try {
    const Helper = browserPopupRedirectResolver as unknown as new () => PopupHelper;
    class LazyHelper extends Helper {
      get _shouldInitProactively() {
        return false;
      }
    }
    return initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
      popupRedirectResolver: LazyHelper as unknown as PopupRedirectResolver,
    });
  } catch {
    // Already set up, after a hot reload.
    return getAuth(app);
  }
}

/**
 * Loads the popup scripts before the Google button is pressed. Phones block a
 * popup that opens too long after the tap, so they must be ready by then.
 */
export function warmUpPopups() {
  const { auth } = firebase();
  const helper = (auth as unknown as { _popupRedirectResolver?: PopupHelper })._popupRedirectResolver;
  helper?._initialize(auth).catch((error) => console.warn("Sign-in popup not ready yet", error));
}

/**
 * Firestore with an on-device cache shared by all open tabs, so a returning
 * member sees their profile, listings and deals at once while fresh data
 * loads. Falls back to the default in-memory cache if the browser refuses
 * IndexedDB (private mode in some browsers) or after a hot reload.
 */
function openFirestore(app: FirebaseApp): Firestore {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    return getFirestore(app);
  }
}

/** True when running against the local emulator suite. */
export const usingEmulators = useEmulators;
