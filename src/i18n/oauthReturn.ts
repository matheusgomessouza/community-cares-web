import { routing } from "./routing";

const localeRoots = new Set([
  "/",
  ...routing.locales.map((locale) => `/${locale}`),
]);

// The GitHub OAuth App returns to its registered callback, the site root.
// The root now shows the landing page, so the code must reach the sign-in
// page, where GitHubButtonComponent exchanges it.
export function oauthReturnTarget(url: URL): URL | null {
  if (!localeRoots.has(url.pathname)) return null;
  if (!url.searchParams.has("code") && !url.searchParams.has("error")) {
    return null;
  }
  const target = new URL(url.toString());
  target.pathname =
    url.pathname === "/" ? "/sign-in" : `${url.pathname}/sign-in`;
  return target;
}
