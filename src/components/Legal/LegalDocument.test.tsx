import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";

import { LegalDocument } from "./LegalDocument";
import { readLegalText } from "./legalTexts";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, locale, children, ...rest }: any) => (
    <a data-locale-link="true" href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

describe("LegalDocument", () => {
  it("shows the privacy policy with one page heading and its 12 sections", () => {
    render(<LegalDocument markdown={readLegalText("pt-BR", "privacy")} />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { level: 1, name: "Política de Privacidade do Community Cares" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(12);
    expect(screen.getByText("2026-12-22")).toBeInTheDocument();
  });

  it("renders the tables with column headers", () => {
    render(<LegalDocument markdown={readLegalText("pt-BR", "privacy")} />);

    const legalBasis = screen.getByRole("columnheader", { name: "Base legal (LGPD)" }).closest("table");
    expect(legalBasis).not.toBeNull();
    expect(within(legalBasis as HTMLElement).getByRole("cell", { name: "Consentimento (art. 7º, I)" })).toBeInTheDocument();
  });

  it("links the contact e-mail with mailto", () => {
    render(<LegalDocument markdown={readLegalText("en", "privacy")} />);

    const mail = screen.getAllByRole("link", { name: "matheuscoworking@outlook.com" });
    expect(mail.length).toBeGreaterThan(0);
    for (const link of mail) expect(link).toHaveAttribute("href", "mailto:matheuscoworking@outlook.com");
  });

  it("opens a site route with the locale link", () => {
    render(<LegalDocument markdown={readLegalText("en", "terms")} />);

    const policy = screen.getByRole("link", { name: "Privacy Policy" });
    expect(policy).toHaveAttribute("href", "/privacy");
    expect(policy).toHaveAttribute("data-locale-link", "true");
  });

  it("shows raw HTML in a text as plain text", () => {
    const { container } = render(
      <LegalDocument markdown={'# Title\n\n<script>alert(1)</script><img src=x onerror="alert(2)">'} />,
    );

    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = render(<LegalDocument markdown={readLegalText("pt-BR", "privacy")} />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
