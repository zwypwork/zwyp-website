import { api } from "./api";
import { signOut } from "./auth";

/** The page opens with this at the end of its address once the account is gone. */
export const DELETED = "#deleted";

/** Closes the member's account for good, then signs this browser out. */
export async function deleteMyAccount() {
  await api("account/delete", { sure: true });
  // The sign-in is already gone from the server, so this only clears the browser.
  await signOut(`/delete-account?done${DELETED}`).catch((error) => console.warn("Signed out with a problem", error));
}
