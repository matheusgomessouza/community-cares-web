import { describe, it, expect, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { axe } from "jest-axe";

import { AboutPage } from "./AboutPage";
import { renderWithIntl } from "@/test/intl";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, locale, children, ...rest }: any) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

describe("AboutPage", () => {
  it("shows the page title in one heading", () => {
    renderWithIntl(<AboutPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Sobre" })).toBeInTheDocument();
  });

  it("explains what the app does and who checks the locations", () => {
    renderWithIntl(<AboutPage />);
    expect(screen.getByRole("region", { name: "O que o app faz" })).toHaveTextContent(
      "cozinhas comunitárias, cozinhas solidárias, abrigos e hospitais",
    );
    expect(screen.getByRole("region", { name: "Quem valida os locais" })).toBeInTheDocument();
  });

  it("lists the three values", () => {
    renderWithIntl(<AboutPage />);
    const values = within(screen.getByRole("list", { name: "Nossos valores" })).getAllByRole("listitem");
    expect(values.map((value) => value.textContent)).toEqual([
      "Acolhimento, nunca pena",
      "Locais indicados por voluntários",
      "Gratuito, sem anúncios",
    ]);
  });

  it("names the city and leaves out the claim that no source confirms", () => {
    renderWithIntl(<AboutPage />);
    expect(screen.getByText(/gratuita em Blumenau/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Onde estamos" })).toBeInTheDocument();
    expect(screen.getByText(/^Blumenau, Santa Catarina\./)).toBeInTheDocument();
    expect(screen.queryByText(/fins lucrativos/i)).not.toBeInTheDocument();
  });

  it("links to the how it works page", () => {
    renderWithIntl(<AboutPage />);
    expect(screen.getByRole("link", { name: "Veja como enviar um local" })).toHaveAttribute(
      "href",
      "/how-it-works",
    );
  });

  it("renders the English text", () => {
    renderWithIntl(<AboutPage />, { locale: "en" });
    expect(screen.getByRole("heading", { level: 1, name: "About" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See how to submit a location" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Where we are" })).toBeInTheDocument();
    expect(screen.getByText(/^Blumenau, Santa Catarina\. The project grows/)).toBeInTheDocument();
    expect(screen.queryByText(/non-profit/i)).not.toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderWithIntl(<AboutPage />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
