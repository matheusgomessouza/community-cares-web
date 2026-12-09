import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";

import { SiteHeader } from "./SiteHeader";
import { AuthProvider } from "./AuthProvider";
import api from "@/lib/api";
import { renderWithIntl } from "@/test/intl";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/",
  Link: ({ href, locale, children, ...rest }: any) => (
    <a href={locale ? `/${locale}${href}` : href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: any) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

vi.mock("@/lib/api");

function renderPage() {
  return renderWithIntl(
    <div>
      <AuthProvider>
        <SiteHeader />
        <main>
          <a href="/location">Conteúdo</a>
        </main>
      </AuthProvider>
      <footer>
        <a href="/about">Rodapé</a>
      </footer>
    </div>,
  );
}

describe("SiteHeader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.get).mockRejectedValue(new Error("401"));
  });

  it("keeps the keyboard in the header and the menu while the mobile menu is open", async () => {
    renderPage();
    const main = screen.getByRole("main");
    const footer = screen.getByRole("contentinfo");

    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));

    await waitFor(() => expect(main).toHaveAttribute("inert"));
    expect(footer).toHaveAttribute("inert");
    expect(screen.getByRole("banner")).not.toHaveAttribute("inert");
    expect(document.getElementById("mobile-menu")).toContainElement(
      document.activeElement as HTMLElement,
    );

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(main).not.toHaveAttribute("inert"));
    expect(footer).not.toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveFocus();
  });

  describe("when the window reaches the desktop width", () => {
    let desktop = false;
    const listeners = new Set<() => void>();

    beforeEach(() => {
      desktop = false;
      listeners.clear();
      vi.stubGlobal("matchMedia", (query: string) => ({
        media: query,
        get matches() {
          return desktop;
        },
        addEventListener: (_: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
      }));
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("closes the mobile menu and removes inert from the page", async () => {
      renderPage();
      const main = screen.getByRole("main");
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      await waitFor(() => expect(main).toHaveAttribute("inert"));

      desktop = true;
      act(() => listeners.forEach((listener) => listener()));

      await waitFor(() => expect(main).not.toHaveAttribute("inert"));
      expect(screen.getByRole("contentinfo")).not.toHaveAttribute("inert");
      expect(document.getElementById("mobile-menu")).toBeNull();
      expect(listeners.size).toBe(0);
    });

    it("uses addListener in a browser without addEventListener on the media query", async () => {
      vi.stubGlobal("matchMedia", (query: string) => ({
        media: query,
        get matches() {
          return desktop;
        },
        addListener: (listener: () => void) => listeners.add(listener),
        removeListener: (listener: () => void) => listeners.delete(listener),
      }));
      renderPage();
      const main = screen.getByRole("main");
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      await waitFor(() => expect(main).toHaveAttribute("inert"));
      expect(listeners.size).toBe(1);

      desktop = true;
      act(() => listeners.forEach((listener) => listener()));

      await waitFor(() => expect(main).not.toHaveAttribute("inert"));
      expect(listeners.size).toBe(0);
    });
  });

  it("returns the focus to the account button when Escape closes the account menu", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: { name: "Marina Souza", avatar_url: "", provider: "GitHub" },
    });
    renderPage();

    const account = await screen.findByRole("button", { name: "Menu da conta" });
    fireEvent.click(account);
    expect(account).toHaveAttribute("aria-controls", "account-menu");
    screen.getAllByRole("button", { name: "Sair" })[0].focus();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(account).toHaveAttribute("aria-expanded", "false");
    expect(account).toHaveFocus();
  });
});
