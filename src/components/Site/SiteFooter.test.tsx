import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, within } from "@testing-library/react";

import { SiteFooter } from "./SiteFooter";
import { AuthProvider } from "./AuthProvider";
import api from "@/lib/api";
import { renderWithIntl } from "@/test/intl";

vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/",
  Link: ({ href, locale, children, ...rest }: any) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/lib/api");

function renderFooter(locale?: "en") {
  return renderWithIntl(
    <AuthProvider>
      <SiteFooter />
    </AuthProvider>,
    locale ? { locale } : undefined,
  );
}

describe("SiteFooter", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockRejectedValue(new Error("401"));
  });

  it("links the privacy policy and the terms in the legal line", () => {
    renderFooter();
    const legal = screen.getByRole("navigation", { name: "Documentos legais" });
    expect(within(legal).getByRole("link", { name: "Privacidade" })).toHaveAttribute("href", "/privacy");
    expect(within(legal).getByRole("link", { name: "Termos" })).toHaveAttribute("href", "/terms");
  });

  it("names the legal links in English", () => {
    renderFooter("en");
    const legal = screen.getByRole("navigation", { name: "Legal documents" });
    expect(within(legal).getByRole("link", { name: "Privacy" })).toBeInTheDocument();
    expect(within(legal).getByRole("link", { name: "Terms" })).toBeInTheDocument();
  });

  it("names the city and leaves out the claim that no source confirms", () => {
    renderFooter();
    expect(
      screen.getByText(
        "Construindo comunidades que acolhem. Blumenau, Santa Catarina.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `© ${new Date().getFullYear()} Community Cares · Blumenau / SC`,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/fins lucrativos/i)).not.toBeInTheDocument();
  });

  it("renders the English text", () => {
    renderFooter("en");
    expect(
      screen.getByText(
        "Building communities that care. Blumenau, Santa Catarina.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/non-profit/i)).not.toBeInTheDocument();
  });
});
