import { firebase } from "./client";

/** The server said no. Its message is written for the member, so show it as it is. */
export class ApiError extends Error {}

/** Calls one of the site's own routes as the signed-in member. */
export async function api<T>(path: string, body: object = {}): Promise<T> {
  const token = await firebase().auth.currentUser?.getIdToken();
  if (!token) throw new ApiError("Sign in first.");
  const response = await fetch(`/api/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (response.ok) return result as T;
  if (response.status === 400 && !result?.error) throw new ApiError("Something in the form isn't right. Check it and try again.");
  throw new ApiError(result?.error ?? "That didn't go through. Try again.");
}

/** What to show when a call failed. */
export function problem(error: unknown, fallback = "That didn't go through. Check your connection and try again.") {
  if (error instanceof ApiError) return error.message;
  console.error(error);
  return fallback;
}
