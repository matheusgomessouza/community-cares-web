// GitHub sends the sign-in back to /sign-in?code=...&state=... or
// ?error=.... Vercel Web Analytics and Speed Insights send the full page URL,
// so without this filter the OAuth code and state reach Vercel. The code is
// single-use, but it is a credential until the exchange ends.
const OAUTH_PARAMS = ["code", "state", "error", "error_description", "error_uri"];

export function withoutOAuthParams(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    // A URL that does not parse can still hold the code, so it loses its query.
    return url.split(/[?#]/)[0];
  }
  for (const name of OAUTH_PARAMS) parsed.searchParams.delete(name);
  return parsed.toString();
}
