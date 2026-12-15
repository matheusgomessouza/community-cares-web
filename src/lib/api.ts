import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API;

if (!baseURL) {
  // eslint-disable-next-line no-console
  console.error(
    "NEXT_PUBLIC_API environment variable is not defined. Axios client will use relative URLs against the current origin."
  );
}

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
});

export default api;

// The API runs on a free Render instance that sleeps when idle. The first
// request wakes it, and the boot can take about a minute, so the login calls
// wait longer than the default timeout.
export const AUTH_TIMEOUT_MS = 90_000;

let wakeUp: Promise<void> | undefined;

/**
 * Starts the wake-up of the API once per page load. The sign-in page calls it
 * when it opens, so the API is usually ready when the OAuth provider sends the
 * user back with the code.
 */
export function wakeApi(): Promise<void> {
  wakeUp ??= api
    .get("/", { timeout: AUTH_TIMEOUT_MS })
    .then(() => undefined)
    .catch(() => undefined);
  return wakeUp;
}
