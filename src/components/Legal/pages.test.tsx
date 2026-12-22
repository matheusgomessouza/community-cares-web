import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import PrivacyPage, { generateMetadata as privacyMetadata } from "@/app/[locale]/privacy/page";
import TermsPage, { generateMetadata as termsMetadata } from "@/app/[locale]/terms/page";
import en from "../../../messages/en.json";
import ptBR from "../../../messages/pt-BR.json";

const setRequestLocale = vi.fn();

vi.mock("next-intl/server", () => ({
  setRequestLocale: (locale: string) => setRequestLocale(locale),
  getTranslations: async ({ locale }: { locale: string }) => {
    const legal: Record<string, Record<string, string>> = (locale === "en" ? en : ptBR).Legal;
    return (key: string) => {
      const [doc, field] = key.split(".");
      return legal[doc][field];
    };
  },
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: any) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("legal pages", () => {
  it("shows the Portuguese privacy policy at /privacy", () => {
    render(<PrivacyPage params={{ locale: "pt-BR" }} />);

    expect(setRequestLocale).toHaveBeenCalledWith("pt-BR");
    expect(
      screen.getByRole("heading", { level: 1, name: "Política de Privacidade do Community Cares" }),
    ).toBeInTheDocument();
  });

  it("shows the English terms at /en/terms", () => {
    render(<TermsPage params={{ locale: "en" }} />);

    expect(screen.getByRole("heading", { level: 1, name: "Community Cares Terms of Use" })).toBeInTheDocument();
  });

  it("gives each page a translated title", async () => {
    expect((await privacyMetadata({ params: { locale: "pt-BR" } })).title).toBe(
      "Política de Privacidade — Community Cares",
    );
    expect((await termsMetadata({ params: { locale: "en" } })).title).toBe("Terms of Use — Community Cares");
  });
});
