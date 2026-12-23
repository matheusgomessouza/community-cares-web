import { describe, expect, it } from "vitest";

import { withoutOAuthParams } from "@/lib/telemetryUrl";

const SITE = "https://community-cares-web.vercel.app";

describe("withoutOAuthParams", () => {
  it("removes the GitHub code and state from the sign-in return", () => {
    expect(withoutOAuthParams(`${SITE}/sign-in?code=abc123&state=xyz789`)).toBe(`${SITE}/sign-in`);
  });

  it("removes the OAuth error fields", () => {
    expect(
      withoutOAuthParams(
        `${SITE}/en/sign-in?error=access_denied&error_description=The+user+denied&error_uri=https%3A%2F%2Fdocs.github.com&state=xyz`,
      ),
    ).toBe(`${SITE}/en/sign-in`);
  });

  it("keeps the other query fields and the path", () => {
    expect(withoutOAuthParams(`${SITE}/en/sign-in?utm_source=newsletter&code=abc123`)).toBe(
      `${SITE}/en/sign-in?utm_source=newsletter`,
    );
  });

  it("keeps a URL without OAuth fields as it is", () => {
    expect(withoutOAuthParams(`${SITE}/how-it-works`)).toBe(`${SITE}/how-it-works`);
  });

  it("drops the whole query of a URL that does not parse", () => {
    expect(withoutOAuthParams("/sign-in?code=abc123#top")).toBe("/sign-in");
  });
});
