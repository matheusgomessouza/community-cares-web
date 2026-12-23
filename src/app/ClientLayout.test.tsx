import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, screen, waitFor, fireEvent, within } from "@testing-library/react";
import { axe } from "jest-axe";

import ClientLayout from "./ClientLayout";
import api, { AUTH_TIMEOUT_MS } from "@/lib/api";
import { PENDING_SIGN_OUT_KEY, clearPendingSignOut } from "@/lib/pendingSignOut";
import { SIGN_OUT_WAIT_MS } from "@/components/Site/AuthProvider";
import { usePathname } from "next/navigation";
import { renderWithIntl } from "@/test/intl";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

vi.mock("@/i18n/navigation", async () => {
  const nav = await import("next/navigation");
  return {
    Link: ({ href, locale, children, ...rest }: any) => (
      <a href={locale ? `/${locale}${href === "/" ? "" : href}` : href} {...rest}>
        {children}
      </a>
    ),
    usePathname: () => nav.usePathname(),
  };
});

vi.mock("next/image", () => ({
  default: ({ src, alt, width, height }: any) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} />
  ),
}));

vi.mock("@/lib/api");

const signedIn = {
  name: "Ana Teresa",
  avatar_url: "https://avatars.githubusercontent.com/u/1",
  provider: "github",
};

function renderLayout(locale: "pt-BR" | "en" = "pt-BR") {
  return renderWithIntl(
    <ClientLayout>
      <p>Conteúdo da página</p>
    </ClientLayout>,
    { locale },
  );
}

describe("ClientLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePathname).mockReturnValue("/");
    vi.mocked(api.get).mockRejectedValue(new Error("401"));
    vi.mocked(api.post).mockResolvedValue({ data: {} });
    window.localStorage.clear();
    clearPendingSignOut();
    delete (window as any).location;
    (window as any).location = { href: "" };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Page structure", () => {
    it("renders the children inside the main landmark", () => {
      renderLayout();
      const main = screen.getByRole("main");
      expect(main).toHaveAttribute("id", "main-content");
      expect(within(main).getByText("Conteúdo da página")).toBeInTheDocument();
    });

    it("renders a skip link to the main content", () => {
      renderLayout();
      expect(
        screen.getByRole("link", { name: "Pular para o conteúdo" }),
      ).toHaveAttribute("href", "#main-content");
    });

    it("renders the header and the footer", () => {
      renderLayout();
      expect(screen.getByRole("banner")).toBeInTheDocument();
      expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    });

    it("has no axe violations", async () => {
      const { container } = renderLayout();
      await waitFor(() => expect(api.get).toHaveBeenCalled());
      expect((await axe(container)).violations).toEqual([]);
    });
  });

  describe("Navigation", () => {
    it("links the main navigation to the public pages", () => {
      renderLayout();
      const nav = screen.getAllByRole("navigation", { name: "Navegação principal" })[0];
      expect(within(nav).getByRole("link", { name: "Como funciona" })).toHaveAttribute("href", "/how-it-works");
      expect(within(nav).getByRole("link", { name: "Sobre" })).toHaveAttribute("href", "/about");
      expect(within(nav).getByRole("link", { name: "Depoimentos" })).toHaveAttribute("href", "/testimonials");
    });

    it("links the logo to the landing page", () => {
      renderLayout();
      const logos = screen.getAllByRole("link", { name: "Community Cares, página inicial" });
      expect(logos.length).toBeGreaterThan(0);
      for (const logo of logos) expect(logo).toHaveAttribute("href", "/");
    });

    it("marks the current page", () => {
      vi.mocked(usePathname).mockReturnValue("/about");
      renderLayout();
      const nav = screen.getAllByRole("navigation", { name: "Navegação principal" })[0];
      expect(within(nav).getByRole("link", { name: "Sobre" })).toHaveAttribute("aria-current", "page");
    });

    it("shows the English labels on the English site", () => {
      renderLayout("en");
      expect(screen.getAllByRole("link", { name: "How it works" }).length).toBeGreaterThan(0);
      expect(screen.getByRole("link", { name: "Submit location" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Skip to content" })).toBeInTheDocument();
    });
  });

  describe("Language switcher", () => {
    it("links both languages and marks the current one", () => {
      renderLayout();
      const group = screen.getAllByRole("group", { name: "Idioma" })[0];
      const pt = within(group).getByRole("link", { name: "Português (BR)" });
      const en = within(group).getByRole("link", { name: "English" });
      expect(pt).toHaveAttribute("aria-current", "true");
      expect(en).not.toHaveAttribute("aria-current");
      expect(en).toHaveAttribute("href", "/en");
      expect(en).toHaveAttribute("lang", "en");
    });
  });

  describe("Authentication state", () => {
    it("fetches the session on mount", async () => {
      renderLayout();
      await waitFor(() => expect(api.get).toHaveBeenCalledWith("/auth/me"));
    });

    it("fetches the session again when the path changes", async () => {
      const { rerender } = renderLayout();
      await waitFor(() => expect(api.get).toHaveBeenCalledTimes(1));
      vi.mocked(usePathname).mockReturnValue("/about");
      rerender(
        <ClientLayout>
          <p>Conteúdo da página</p>
        </ClientLayout>,
      );
      await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
    });

    it("sends a visitor without a session to the sign-in page", async () => {
      renderLayout();
      await waitFor(() => expect(api.get).toHaveBeenCalled());
      expect(screen.getByRole("link", { name: "Enviar local" })).toHaveAttribute("href", "/sign-in");
      expect(screen.queryByRole("button", { name: "Menu da conta" })).not.toBeInTheDocument();
    });

    it("shows the user and sends the submit link to the form", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: signedIn });
      renderLayout();
      expect(await screen.findByText("Ana Teresa")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Enviar local" })).toHaveAttribute("href", "/location");
    });

    it("shows the avatar image when the provider sends one", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: signedIn });
      const { container } = renderLayout();
      await screen.findByText("Ana Teresa");
      expect(container.querySelector(`img[src="${signedIn.avatar_url}"]`)).not.toBeNull();
    });

    it("shows the initials when the provider sends no avatar", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: { ...signedIn, avatar_url: "" } });
      renderLayout();
      await screen.findByText("Ana Teresa");
      expect(screen.getByText("AT")).toBeInTheDocument();
    });

    it("treats an empty session as signed out", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: {} });
      renderLayout();
      await waitFor(() => expect(api.get).toHaveBeenCalled());
      expect(screen.queryByRole("button", { name: "Menu da conta" })).not.toBeInTheDocument();
    });
  });

  describe("Account menu and logout", () => {
    async function openAccountMenu() {
      vi.mocked(api.get).mockResolvedValue({ data: signedIn });
      renderLayout();
      fireEvent.click(await screen.findByRole("button", { name: "Menu da conta" }));
    }

    it("toggles the account menu", async () => {
      await openAccountMenu();
      const trigger = screen.getByRole("button", { name: "Menu da conta" });
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("button", { name: "Sair" })).toBeInTheDocument();
      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("closes the account menu with Escape", async () => {
      await openAccountMenu();
      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("button", { name: "Sair" })).not.toBeInTheDocument();
    });

    it("logs out and returns to the landing page", async () => {
      await openAccountMenu();
      fireEvent.click(screen.getByRole("button", { name: "Sair" }));
      await waitFor(() => expect(window.location.href).toBe("/"));
      expect(api.post).toHaveBeenCalledWith("/auth/logout", undefined, { timeout: AUTH_TIMEOUT_MS });
      expect(screen.queryByText("Ana Teresa")).not.toBeInTheDocument();
      expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
    });

    it("returns to the English landing page on the English site", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: signedIn });
      renderLayout("en");
      fireEvent.click(await screen.findByRole("button", { name: "Account menu" }));
      fireEvent.click(screen.getByRole("button", { name: "Log out" }));
      await waitFor(() => expect(window.location.href).toBe("/en"));
    });

    it("clears the session when the logout request fails", async () => {
      vi.mocked(api.post).mockRejectedValue(new Error("network"));
      await openAccountMenu();
      fireEvent.click(screen.getByRole("button", { name: "Sair" }));
      await waitFor(() => expect(window.location.href).toBe("/"));
      expect(screen.queryByText("Ana Teresa")).not.toBeInTheDocument();
      expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBe("1");
    });

    it("stays signed out on the next visit after a failed sign-out and sends it again", async () => {
      window.localStorage.setItem(PENDING_SIGN_OUT_KEY, "1");
      vi.mocked(api.get).mockResolvedValue({ data: signedIn });
      renderLayout();

      await waitFor(() => expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull());
      expect(api.post).toHaveBeenCalledWith("/auth/logout", undefined, { timeout: AUTH_TIMEOUT_MS });
      expect(api.get).not.toHaveBeenCalledWith("/auth/me");
      expect(screen.queryByRole("button", { name: "Menu da conta" })).not.toBeInTheDocument();
    });

    it("sends the pending sign-out again when the connection returns", async () => {
      window.localStorage.setItem(PENDING_SIGN_OUT_KEY, "1");
      vi.mocked(api.post).mockRejectedValueOnce(new Error("network"));
      renderLayout();
      await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBe("1"));

      act(() => {
        window.dispatchEvent(new Event("online"));
      });

      await waitFor(() => expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull());
      expect(api.post).toHaveBeenCalledTimes(2);
    });

    it("leaves the page when the sign-out request does not answer", async () => {
      let fail: (error: Error) => void = () => {};
      vi.mocked(api.post).mockReturnValue(new Promise((_, reject) => (fail = reject)));
      await openAccountMenu();
      vi.useFakeTimers();
      try {
        fireEvent.click(screen.getByRole("button", { name: "Sair" }));
        await act(() => vi.advanceTimersByTimeAsync(SIGN_OUT_WAIT_MS - 1));
        expect(window.location.href).toBe("");
        await act(() => vi.advanceTimersByTimeAsync(1));
        expect(window.location.href).toBe("/");
        expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBe("1");
      } finally {
        vi.useRealTimers();
        // The request is shared by every caller in this module. A request
        // that never settles would answer the next tests.
        await act(async () => fail(new Error("timeout")));
      }
    });

    it("sends the sign-out when the browser blocks the storage", async () => {
      await openAccountMenu();
      const spies = (["getItem", "setItem", "removeItem"] as const).map((method) =>
        vi.spyOn(Storage.prototype, method).mockImplementation(() => {
          throw new Error("blocked");
        }),
      );
      try {
        fireEvent.click(screen.getByRole("button", { name: "Sair" }));
        await waitFor(() => expect(window.location.href).toBe("/"));
        expect(api.post).toHaveBeenCalledWith("/auth/logout", undefined, { timeout: AUTH_TIMEOUT_MS });
      } finally {
        spies.forEach((spy) => spy.mockRestore());
      }
    });

    it("keeps the signed-out state when /auth/me answers after a sign-out in another tab", async () => {
      let answer: (value: unknown) => void = () => {};
      vi.mocked(api.get).mockReturnValue(new Promise((resolve) => (answer = resolve)));
      renderLayout();
      await waitFor(() => expect(api.get).toHaveBeenCalledWith("/auth/me"));

      window.localStorage.setItem(PENDING_SIGN_OUT_KEY, "1");
      act(() => {
        window.dispatchEvent(new StorageEvent("storage", { key: PENDING_SIGN_OUT_KEY, newValue: "1" }));
      });
      await act(async () => {
        answer({ data: signedIn });
      });

      expect(screen.queryByRole("button", { name: "Menu da conta" })).not.toBeInTheDocument();
    });

    it("signs out this tab when another tab starts a sign-out", async () => {
      await openAccountMenu();
      act(() => {
        window.dispatchEvent(new StorageEvent("storage", { key: PENDING_SIGN_OUT_KEY, newValue: "1" }));
      });
      await waitFor(() =>
        expect(screen.queryByRole("button", { name: "Menu da conta" })).not.toBeInTheDocument(),
      );
    });
  });

  describe("Mobile menu", () => {
    const mobileMenu = () => document.getElementById("mobile-menu");

    it("opens and closes the menu", () => {
      renderLayout();
      const button = screen.getByRole("button", { name: "Abrir menu" });
      expect(button).toHaveAttribute("aria-expanded", "false");
      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-expanded", "true");
      expect(button).toHaveAccessibleName("Fechar menu");
      expect(button).toHaveAttribute("aria-controls", "mobile-menu");
      expect(mobileMenu()).toBeInTheDocument();
      fireEvent.click(button);
      expect(mobileMenu()).toBeNull();
    });

    it("closes the menu with Escape", () => {
      renderLayout();
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      expect(mobileMenu()).toBeInTheDocument();
      fireEvent.keyDown(document, { key: "Escape" });
      expect(mobileMenu()).toBeNull();
    });

    it("moves the focus into the menu", () => {
      renderLayout();
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      expect(mobileMenu()?.contains(document.activeElement)).toBe(true);
    });

    it("closes the menu when a link is chosen", () => {
      renderLayout();
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      fireEvent.click(within(mobileMenu() as HTMLElement).getByRole("link", { name: "Sobre" }));
      expect(mobileMenu()).toBeNull();
    });

    it("shows the user and the logout button when signed in", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: signedIn });
      renderLayout();
      await screen.findByText("Ana Teresa");
      fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
      const menu = mobileMenu() as HTMLElement;
      expect(within(menu).getByText("Ana Teresa")).toBeInTheDocument();
      expect(within(menu).getByRole("button", { name: "Sair" })).toBeInTheDocument();
    });
  });
});
