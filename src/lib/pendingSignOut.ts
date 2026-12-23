import api, { AUTH_TIMEOUT_MS } from "@/lib/api";

// The refresh cookie is HttpOnly and belongs to the API domain, so only a
// request that reaches the API can delete it. When the sign-out request
// fails, this mark keeps the site signed out and makes it send the request
// again. localStorage keeps the mark after the browser closes.
export const PENDING_SIGN_OUT_KEY = "cc_pending_sign_out";

let inFlight: Promise<boolean> | null = null;
// A browser that blocks storage keeps no mark, and the request would never
// leave. This copy keeps the mark for the current page.
let pendingInPage = false;

export function hasPendingSignOut() {
  if (pendingInPage) return true;
  try {
    return window.localStorage.getItem(PENDING_SIGN_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

export function markSignOutPending() {
  pendingInPage = true;
  try {
    window.localStorage.setItem(PENDING_SIGN_OUT_KEY, "1");
  } catch {
    // Blocked storage: the site cannot remember the sign-out across visits.
  }
}

export function clearPendingSignOut() {
  pendingInPage = false;
  try {
    window.localStorage.removeItem(PENDING_SIGN_OUT_KEY);
  } catch {
    // Blocked storage holds no mark.
  }
}

// Sends the pending sign-out request. Resolves true when no sign-out is
// pending any more. Concurrent callers share 1 request, so a sign-in that
// waits for it never sends its new cookie to /auth/logout.
export function finishPendingSignOut(): Promise<boolean> {
  if (!hasPendingSignOut()) return Promise.resolve(true);
  // The API can be asleep, so the request gets the sign-in timeout.
  inFlight ??= api
    .post("/auth/logout", undefined, { timeout: AUTH_TIMEOUT_MS })
    .then(() => {
      clearPendingSignOut();
      return true;
    })
    .catch((error) => {
      console.error("Sign-out request failed", error instanceof Error ? error.message : "unknown error");
      return false;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}
