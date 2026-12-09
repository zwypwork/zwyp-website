/**
 * Remembers where a visitor was headed before sign-in or profile setup, so
 * they land back there afterwards. Kept for this tab only.
 */
const KEY = "zwyp:return-to";

/** Only paths inside this site, never another origin. */
function safePath(path: string | null): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}

export function rememberReturnTo(path: string) {
  const safe = safePath(path);
  if (!safe) return;
  try {
    sessionStorage.setItem(KEY, safe);
  } catch {
    // Storage blocked: the visitor lands on their home screen instead.
  }
}

/** Reads and clears the saved path. */
export function takeReturnTo(): string | null {
  try {
    const path = safePath(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    return path;
  } catch {
    return null;
  }
}

export function peekReturnTo(): string | null {
  try {
    return safePath(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function clearReturnTo() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
