import React from "react";
import userEvent from "@testing-library/user-event";
import { describe, test, expect, beforeEach, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { SLOW_NOTICE_MS } from "@/components/Button/useSlowNotice";
import { GitHubButtonComponent } from "@/components/Button/GitHubButtonComponent";
import api from "@/lib/api";

// Mocks must be defined before importing the component under test
const pushMock = vi.fn();
let searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => ({
    get: (name: string) => searchParams.get(name),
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

describe("Authorization component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.post.mockReset();
    mockedApi.get.mockReset();
    searchParams = new URLSearchParams();
    process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID = "github_client_123";
    process.env.NEXT_PUBLIC_API = "https://api.example.com";
    window.sessionStorage.clear();
  });

  test("if the component render as expected", () => {
    render(<GitHubButtonComponent />);
    expect(screen.getByRole("button")).toHaveTextContent("GitHub");
  });

  test("shows config error if GitHub client id is missing", async () => {
    delete process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
    delete process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID_DEV;

    render(<GitHubButtonComponent />);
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

    render(<GitHubButtonComponent />);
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
        }),
        { timeout: 90_000 },
      );
    });

    await waitFor(() => {
      expect(mockedApi.get).toHaveBeenCalledWith("/auth/me", { timeout: 90_000 });
    });

    expect(pushMock).toHaveBeenCalledWith("/location");
  });

  test("shows error message when authentication request fails", async () => {
    searchParams = new URLSearchParams("code=badcode");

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
      mockedApi.post.mockReturnValue(new Promise(() => {}));

      render(<GitHubButtonComponent labels={{ idle: "GitHub", busy: "Autenticando…", slow: "O servidor está iniciando." }} />);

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
