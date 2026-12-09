import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { axe } from "jest-axe";

import { HowItWorksPage } from "./HowItWorksPage";
import { AuthProvider } from "@/components/Site/AuthProvider";
import api from "@/lib/api";
import { renderWithIntl } from "@/test/intl";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/how-it-works"),
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, locale, children, ...rest }: any) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/lib/api");

function renderPage(locale: "pt-BR" | "en" = "pt-BR") {
  return renderWithIntl(
    <AuthProvider>
      <HowItWorksPage />
    </AuthProvider>,
    { locale },
  );
}

describe("HowItWorksPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.get).mockRejectedValue(new Error("401"));
  });

  it("shows the page title in one heading", () => {
    renderPage();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Como funciona" })).toBeInTheDocument();
  });

  it("lists the four steps in order", () => {
    renderPage();
    const steps = within(screen.getByRole("region", { name: "Os quatro passos" })).getAllByRole(
      "listitem",
    );
    expect(steps.map((step) => within(step).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "Alguém encontra um ponto de comida",
      "A pessoa envia os dados",
      "Um administrador confere",
      "O local aparece no app",
    ]);
  });

  it("only gives guidelines that the submit form supports", () => {
    renderPage();
    const guidelines = within(screen.getByRole("region", { name: "Antes de enviar" })).getAllByRole(
      "listitem",
    );
    expect(guidelines).toHaveLength(5);
    expect(screen.queryByText(/horário|cadeira de rodas|observação/i)).not.toBeInTheDocument();
  });

  it("sends a visitor without a session to the sign-in page", async () => {
    renderPage();
    const link = screen.getByRole("link", { name: "Enviar um local" });
    await waitFor(() => expect(link).toHaveAttribute("href", "/sign-in"));
  });

  it("sends a signed-in user to the submit form", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { name: "Ana", provider: "github" } });
    renderPage();
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Enviar um local" })).toHaveAttribute("href", "/location"),
    );
  });

  it("renders the English text", () => {
    renderPage("en");
    expect(screen.getByRole("heading", { level: 1, name: "How it works" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Before you send" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Submit a location" })).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderPage();
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Enviar um local" })).toHaveAttribute("href", "/sign-in"),
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
