import { describe, expect, it } from "vitest";
import { oauthReturnTarget } from "./oauthReturn";

const target = (path: string) =>
  oauthReturnTarget(new URL(`https://example.test${path}`))?.toString() ?? null;

describe("oauthReturnTarget", () => {
  it("sends a GitHub code on the root to the sign-in page", () => {
    expect(target("/?code=abc")).toBe("https://example.test/sign-in?code=abc");
  });

  it("keeps the locale prefix", () => {
    expect(target("/en?code=abc")).toBe("https://example.test/en/sign-in?code=abc");
    expect(target("/pt-BR?code=abc")).toBe(
      "https://example.test/pt-BR/sign-in?code=abc",
    );
  });

  it("keeps every query parameter", () => {
    expect(target("/?code=abc&state=xyz")).toBe(
      "https://example.test/sign-in?code=abc&state=xyz",
    );
  });

  it("sends a GitHub error on the root to the sign-in page", () => {
    expect(target("/?error=access_denied")).toBe(
      "https://example.test/sign-in?error=access_denied",
    );
  });

  it("ignores the root without OAuth parameters", () => {
    expect(target("/")).toBeNull();
    expect(target("/en?utm_source=x")).toBeNull();
  });

  it("ignores other pages", () => {
    expect(target("/about?code=abc")).toBeNull();
    expect(target("/sign-in?code=abc")).toBeNull();
    expect(target("/en/sign-in?code=abc")).toBeNull();
  });
});
