import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";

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
