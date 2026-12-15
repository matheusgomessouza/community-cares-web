import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { axe } from "jest-axe";

import { LandingPage } from "./LandingPage";
import { AuthProvider } from "@/components/Site/AuthProvider";
import api from "@/lib/api";
import { renderWithIntl } from "@/test/intl";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, locale, children, ...rest }: any) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, width, height }: any) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} />
  ),
}));

vi.mock("@/lib/api");

function renderLanding(locale: "pt-BR" | "en" = "pt-BR") {
  return renderWithIntl(
    <AuthProvider>
      <LandingPage />
    </AuthProvider>,
    { locale },
  );
}

describe("LandingPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.get).mockRejectedValue(new Error("401"));
  });

  it("shows the promise in one heading", () => {
    renderLanding();
    expect(
      screen.getByRole("heading", { level: 1, name: "Comida gratuita perto de quem precisa." }),
    ).toBeInTheDocument();
  });

  it("shows the sections in order", () => {
    renderLanding();
    const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual([
      "Por que confiar no mapa",
      "Do bairro para o mapa em 3 passos",
      "O que você encontra no mapa",
      "Conhece um lugar que serve comida?",
    ]);
  });

  it("lists the 4 location types of the location form", () => {
    renderLanding();
    const section = screen.getByRole("region", { name: "O que você encontra no mapa" });
    const items = within(section).getAllByRole("listitem");
    expect(items.map((item) => within(item).getByRole("heading").textContent)).toEqual([
      "Cozinha comunitária",
      "Cozinha solidária",
      "Abrigo",
      "Hospital",
    ]);
  });

  it("lists the 3 steps in order", () => {
    renderLanding();
    const section = screen.getByRole("region", { name: "Do bairro para o mapa em 3 passos" });
    expect(within(section).getAllByRole("listitem")).toHaveLength(3);
    expect(within(section).getByRole("link", { name: "Ver o passo a passo" })).toHaveAttribute(
      "href",
      "/how-it-works",
    );
  });

  it("sends a visitor without a session to the sign-in page", async () => {
    renderLanding();
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/auth/me"));
    const links = screen.getAllByRole("link", { name: "Enviar um local" });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link).toHaveAttribute("href", "/sign-in");
    expect(screen.getByRole("link", { name: "Como funciona" })).toHaveAttribute("href", "/how-it-works");
  });

  it("sends a signed-in user to the location form", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { name: "Ana", provider: "github" } });
    renderLanding();
    await waitFor(() => {
      for (const link of screen.getAllByRole("link", { name: "Enviar um local" })) {
        expect(link).toHaveAttribute("href", "/location");
      }
    });
  });

  it("names the city and leaves out the claim that no source confirms", () => {
    renderLanding();
    expect(screen.getByText("Blumenau · Santa Catarina")).toBeInTheDocument();
    expect(screen.getByText(/comida de graça em Blumenau\./)).toBeInTheDocument();
    expect(screen.queryByText(/fins lucrativos/i)).not.toBeInTheDocument();
  });

  it("describes both hero images", () => {
    renderLanding();
    expect(screen.getByAltText(/Tela do app Community Cares/)).toBeInTheDocument();
    expect(screen.getByAltText(/Mapa com pinos/)).toBeInTheDocument();
  });

  it("renders the English text on the English site", () => {
    renderLanding("en");
    expect(
      screen.getByRole("heading", { level: 1, name: "Free food, close to the people who need it." }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Submit a location" })).toHaveLength(2);
    expect(screen.getByAltText(/Community Cares app screen/)).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderLanding();
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect((await axe(container)).violations).toEqual([]);
  });
});
