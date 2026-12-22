import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { axe } from "jest-axe";

import { SignInPage } from "./SignInPage";
import { renderWithIntl } from "@/test/intl";

vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: any) => <>{children}</>,
}));

vi.mock("@/components/Button/GoogleButtonComponent", () => ({
  GoogleButtonComponent: ({ labels }: any) => <button type="button">{labels.idle}</button>,
}));

vi.mock("@/components/Button/GitHubButtonComponent", () => ({
  GitHubButtonComponent: ({ labels }: any) => <button type="button">{labels.idle}</button>,
}));

const wakeApi = vi.hoisted(() => vi.fn(() => Promise.resolve()));

vi.mock("@/lib/api", () => ({ wakeApi }));

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, locale, children, ...rest }: any) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

describe("SignInPage", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "client-id.apps.googleusercontent.com");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("shows only GitHub when the Google client id is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "");
    renderWithIntl(<SignInPage />);
    const card = screen.getByRole("region", { name: "Entrar ou criar conta" });
    expect(within(card).getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Continuar com GitHub",
    ]);
  });

  it("starts the wake-up of the API when it opens", () => {
    wakeApi.mockClear();
    renderWithIntl(<SignInPage />);
    expect(wakeApi).toHaveBeenCalledTimes(1);
  });

  it("shows one page heading and the sign-in card", () => {
    renderWithIntl(<SignInPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Comunidade que acolhe." })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Entrar ou criar conta" })).toBeInTheDocument();
  });

  it("passes the translated labels to both provider buttons", () => {
    renderWithIntl(<SignInPage />);
    const card = screen.getByRole("region", { name: "Entrar ou criar conta" });
    expect(within(card).getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Continuar com Google",
      "Continuar com GitHub",
    ]);
  });

  it("lists the three reasons to sign in", () => {
    renderWithIntl(<SignInPage />);
    expect(within(screen.getByRole("list", { name: "Por que entrar" })).getAllByRole("listitem")).toHaveLength(3);
  });

  it("names the city and leaves out the claims that no source confirms", () => {
    renderWithIntl(<SignInPage />);
    expect(screen.getByText(/onde encontrar comida em Blumenau/)).toBeInTheDocument();
    expect(screen.queryByText(/5 minutos|horário|voluntários da cidade/i)).not.toBeInTheDocument();
  });

  it("links the terms of use and the privacy policy in the legal sentence", () => {
    renderWithIntl(<SignInPage />);
    expect(screen.getByRole("link", { name: "termos de uso" })).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("link", { name: "política de privacidade" })).toHaveAttribute("href", "/privacy");
    expect(screen.getByText(/Ao entrar, você aceita os/)).toBeInTheDocument();
  });

  it("renders the English text", () => {
    renderWithIntl(<SignInPage />, { locale: "en" });
    expect(screen.getByRole("heading", { level: 1, name: "A community that cares." })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue with GitHub" })).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderWithIntl(<SignInPage />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
