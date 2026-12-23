import React from "react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, beforeEach, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { SLOW_NOTICE_MS } from "@/components/Button/useSlowNotice";
import { GitHubButtonComponent } from "@/components/Button/GitHubButtonComponent";
import api from "@/lib/api";
import { PENDING_SIGN_OUT_KEY, clearPendingSignOut } from "@/lib/pendingSignOut";

// Mocks must be defined before importing the component under test
const pushMock = vi.fn();
let searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => ({
    get: (name: string) => searchParams.get(name),
    has: (name: string) => searchParams.has(name),
  }),
}));

vi.mock("@/lib/api", () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
  AUTH_TIMEOUT_MS: 90_000,
}));

const mockedApi = vi.mocked(api, true);

// The click on the button stores the confirmation before the trip to GitHub.
function confirmAdultInThisTab() {
  sessionStorage.setItem("github_adult_text_version", "2026-12-19");
}

describe("Authorization component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.post.mockReset();
    mockedApi.get.mockReset();
    searchParams = new URLSearchParams();
    process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID = "github_client_123";
    process.env.NEXT_PUBLIC_API = "https://api.example.com";
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/");
    clearPendingSignOut();
  });

  test("stays disabled and does not leave for GitHub before the 18+ confirmation", async () => {
    const { rerender } = render(<GitHubButtonComponent />);
    const button = screen.getByRole("button");

    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(sessionStorage.getItem("github_code_verifier")).toBeNull();
    expect(sessionStorage.getItem("github_adult_text_version")).toBeNull();

    rerender(<GitHubButtonComponent adultConfirmed />);
    expect(button).not.toBeDisabled();
  });

  test("keeps the 18+ confirmation with the PKCE verifier on the way to GitHub", async () => {
    // jsdom cannot navigate to GitHub and reports it on the console.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(<GitHubButtonComponent adultConfirmed />);

      await userEvent.click(screen.getByRole("button"));

      await waitFor(() => expect(sessionStorage.getItem("github_code_verifier")).not.toBeNull());
      expect(sessionStorage.getItem("github_adult_text_version")).toBe("2026-12-19");
    } finally {
      spy.mockRestore();
    }
  });

  test("does not exchange a code that reaches the tab without the 18+ confirmation", async () => {
    searchParams = new URLSearchParams("code=abc123");

    render(
      <GitHubButtonComponent
        labels={{ idle: "GitHub", busy: "Autenticando…", slow: "", adultMissing: "Confirme que tem 18 anos ou mais." }}
      />,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Confirme que tem 18 anos ou mais.");
    expect(mockedApi.post).not.toHaveBeenCalled();
    expect(pushMock).not.toHaveBeenCalled();
  });

  test("if the component render as expected", () => {
    render(<GitHubButtonComponent />);
    expect(screen.getByRole("button")).toHaveTextContent("GitHub");
  });

  test("shows config error if GitHub client id is missing", async () => {
    delete process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
    delete process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID_DEV;

    render(<GitHubButtonComponent adultConfirmed />);
    const button = screen.getByRole("button");

    await waitFor(() => expect(button).not.toBeDisabled());
    await userEvent.click(button);

    expect(
      await screen.findByText(
        "Configuração de OAuth ausente. Contate o suporte.",
      ),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  test("keeps the error inside the button column", async () => {
    delete process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
    delete process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID_DEV;

    render(<GitHubButtonComponent adultConfirmed />);
    const button = screen.getByRole("button");

    await userEvent.click(button);

    const error = await screen.findByText(
      "Configuração de OAuth ausente. Contate o suporte.",
    );

    // The error must share the button column. As a sibling in the button row,
    // the error took a third column and squeezed the buttons.
    const column = button.parentElement;
    expect(column).toBe(error.parentElement);
    expect(column).toHaveClass("flex-col");
  });

  test("does not log the PKCE verifier or the tokens on failure", async () => {
    searchParams = new URLSearchParams("code=abc123");
    sessionStorage.setItem("github_code_verifier", "SECRET_VERIFIER");
    confirmAdultInThisTab();

    const axiosError = Object.assign(
      new Error("Request failed with status code 500"),
      {
        config: {
          data: {
            code: "abc123",
            env: "web",
            code_verifier: "SECRET_VERIFIER",
          },
        },
        response: { data: { access_token: "SECRET_TOKEN" } },
      },
    );
    mockedApi.post.mockRejectedValue(axiosError);
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<GitHubButtonComponent />);

    await waitFor(() => expect(mockedApi.post).toHaveBeenCalled());

    const logged = spy.mock.calls
      .flat()
      .map((arg) => {
        try {
          return JSON.stringify(arg);
        } catch {
          return String(arg);
        }
      })
      .join(" ");
    expect(logged).not.toContain("SECRET_VERIFIER");
    expect(logged).not.toContain("SECRET_TOKEN");
    spy.mockRestore();
  });

  test("exchanges code for token and redirects on success", async () => {
    searchParams = new URLSearchParams("code=abc123");
    confirmAdultInThisTab();

    mockedApi.post.mockResolvedValue({
      status: 200,
      data: { access_token: "token_456" },
    });
    mockedApi.get.mockResolvedValue({ status: 200 });

    render(<GitHubButtonComponent />);

    await waitFor(() => {
      expect(mockedApi.post).toHaveBeenCalledWith(
        "/users/authenticate/github",
        expect.objectContaining({
          code: "abc123",
          env: "web",
          adult_confirmed: true,
          adult_text_version: "2026-12-19",
        }),
        { timeout: 90_000 },
      );
    });
    expect(sessionStorage.getItem("github_adult_text_version")).toBeNull();

    await waitFor(() => {
      expect(mockedApi.get).toHaveBeenCalledWith("/auth/me", { timeout: 90_000 });
    });

    expect(pushMock).toHaveBeenCalledWith("/location");
  });

  test("sends a pending sign-out before the code exchange", async () => {
    searchParams = new URLSearchParams("code=abc123");
    confirmAdultInThisTab();
    window.localStorage.setItem(PENDING_SIGN_OUT_KEY, "1");
    mockedApi.post.mockResolvedValue({ status: 200, data: {} });
    mockedApi.get.mockResolvedValue({ status: 200 });

    render(<GitHubButtonComponent />);

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/location"));
    expect(mockedApi.post.mock.calls.map(([url]) => url)).toEqual([
      "/auth/logout",
      "/users/authenticate/github",
    ]);
  });

  test("drops a failed old sign-out after the new sign-in, so the next visit keeps the new session", async () => {
    searchParams = new URLSearchParams("code=abc123");
    confirmAdultInThisTab();
    window.localStorage.setItem(PENDING_SIGN_OUT_KEY, "1");
    mockedApi.post.mockImplementation(async (url: string) => {
      if (url === "/auth/logout") throw new Error("network");
      return { status: 200, data: {} };
    });
    mockedApi.get.mockResolvedValue({ status: 200 });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(<GitHubButtonComponent />);

      await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/location"));
      expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  describe("closing the GitHub return before the page loads Google", () => {
    // The page loads the Google script when onReturnClosed runs, so the tab
    // must hold no code and no verifier at that moment.
    function watchReturnClosed() {
      const seen: { verifier: string | null; adult: string | null; url: string }[] = [];
      const onReturnClosed = vi.fn(() => {
        seen.push({
          verifier: sessionStorage.getItem("github_code_verifier"),
          adult: sessionStorage.getItem("github_adult_text_version"),
          url: window.location.href,
        });
      });
      return { onReturnClosed, seen };
    }

    test("after a failed exchange", async () => {
      window.history.replaceState({}, "", "/sign-in?code=abc123");
      searchParams = new URLSearchParams("code=abc123");
      confirmAdultInThisTab();
      sessionStorage.setItem("github_code_verifier", "verifier-123");
      mockedApi.post.mockRejectedValue(new Error("Request failed with status code 500"));
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        const { onReturnClosed, seen } = watchReturnClosed();
        render(<GitHubButtonComponent onReturnClosed={onReturnClosed} />);

        await waitFor(() => expect(onReturnClosed).toHaveBeenCalledTimes(1));
        expect(mockedApi.post).toHaveBeenCalled();
        expect(seen).toEqual([{ verifier: null, adult: null, url: "http://localhost:3000/sign-in" }]);
      } finally {
        spy.mockRestore();
      }
    });

    test("after a code that arrives without the 18+ confirmation", async () => {
      window.history.replaceState({}, "", "/sign-in?code=abc123");
      searchParams = new URLSearchParams("code=abc123");
      sessionStorage.setItem("github_code_verifier", "verifier-123");
      const { onReturnClosed, seen } = watchReturnClosed();

      render(<GitHubButtonComponent onReturnClosed={onReturnClosed} />);

      await waitFor(() => expect(onReturnClosed).toHaveBeenCalledTimes(1));
      expect(mockedApi.post).not.toHaveBeenCalled();
      expect(seen).toEqual([{ verifier: null, adult: null, url: "http://localhost:3000/sign-in" }]);
    });

    test("after GitHub returns an error", async () => {
      window.history.replaceState({}, "", "/sign-in?error=access_denied&error_description=The+user+denied");
      searchParams = new URLSearchParams("error=access_denied&error_description=The+user+denied");
      confirmAdultInThisTab();
      sessionStorage.setItem("github_code_verifier", "verifier-123");
      const { onReturnClosed, seen } = watchReturnClosed();

      render(<GitHubButtonComponent onReturnClosed={onReturnClosed} />);

      await waitFor(() => expect(onReturnClosed).toHaveBeenCalledTimes(1));
      expect(mockedApi.post).not.toHaveBeenCalled();
      expect(seen).toEqual([{ verifier: null, adult: null, url: "http://localhost:3000/sign-in" }]);
    });

    test("after a return with an empty code", async () => {
      window.history.replaceState({}, "", "/sign-in?code=");
      searchParams = new URLSearchParams("code=");
      sessionStorage.setItem("github_code_verifier", "verifier-123");
      const { onReturnClosed, seen } = watchReturnClosed();

      render(<GitHubButtonComponent onReturnClosed={onReturnClosed} />);

      await waitFor(() => expect(onReturnClosed).toHaveBeenCalledTimes(1));
      expect(mockedApi.post).not.toHaveBeenCalled();
      expect(seen).toEqual([{ verifier: null, adult: null, url: "http://localhost:3000/sign-in" }]);
    });

    test("when the browser blocks sessionStorage", async () => {
      window.history.replaceState({}, "", "/sign-in?error=access_denied");
      searchParams = new URLSearchParams("error=access_denied");
      const blocked = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      });
      try {
        const urls: string[] = [];
        const onReturnClosed = vi.fn(() => {
          urls.push(window.location.href);
        });
        render(<GitHubButtonComponent onReturnClosed={onReturnClosed} />);

        await waitFor(() => expect(onReturnClosed).toHaveBeenCalledTimes(1));
        expect(blocked).toHaveBeenCalled();
        expect(urls).toEqual(["http://localhost:3000/sign-in"]);
      } finally {
        blocked.mockRestore();
      }
    });

    test("not after a successful sign-in, because the page leaves for /location", async () => {
      window.history.replaceState({}, "", "/sign-in?code=abc123");
      searchParams = new URLSearchParams("code=abc123");
      confirmAdultInThisTab();
      mockedApi.post.mockResolvedValue({ status: 200, data: {} });
      mockedApi.get.mockResolvedValue({ status: 200 });
      const { onReturnClosed } = watchReturnClosed();

      render(<GitHubButtonComponent onReturnClosed={onReturnClosed} />);

      await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/location"));
      expect(onReturnClosed).not.toHaveBeenCalled();
    });

    test("not on a plain visit", () => {
      const { onReturnClosed } = watchReturnClosed();
      render(<GitHubButtonComponent onReturnClosed={onReturnClosed} />);
      expect(onReturnClosed).not.toHaveBeenCalled();
    });
  });

  test("shows error message when authentication request fails", async () => {
    searchParams = new URLSearchParams("code=badcode");
    confirmAdultInThisTab();

    mockedApi.post.mockRejectedValue(new Error("network error"));

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<GitHubButtonComponent />);

    expect(
      await screen.findByText(
        "Erro na autenticação. Verifique e tente novamente.",
      ),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  // The free Render instance can take about a minute to boot. Without the busy
  // state, the return from GitHub looked like a page refresh.
  test("shows the busy state during the code exchange and a notice when it is slow", () => {
    vi.useFakeTimers();
    try {
      searchParams = new URLSearchParams("code=abc123");
      confirmAdultInThisTab();
      mockedApi.post.mockReturnValue(new Promise(() => {}));

      render(
        <GitHubButtonComponent
          labels={{ idle: "GitHub", busy: "Autenticando…", slow: "O servidor está iniciando.", adultMissing: "" }}
        />,
      );

      const button = screen.getByRole("button");
      expect(button).toHaveTextContent("Autenticando…");
      expect(button).toBeDisabled();

      act(() => {
        vi.advanceTimersByTime(SLOW_NOTICE_MS - 1);
      });
      expect(screen.queryByRole("status")).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.getByRole("status")).toHaveTextContent("O servidor está iniciando.");
    } finally {
      vi.useRealTimers();
    }
  });
});
