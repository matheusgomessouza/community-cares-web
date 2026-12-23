import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import api from "@/lib/api";
import { PENDING_SIGN_OUT_KEY, clearPendingSignOut } from "@/lib/pendingSignOut";
import { SLOW_NOTICE_MS } from "@/components/Button/useSlowNotice";
import { GoogleButtonComponent } from "./GoogleButtonComponent";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

let onSuccessHandler: ((arg: any) => Promise<void> | void) | null = null;

vi.mock("@react-oauth/google", () => ({
  useGoogleLogin: (config: { onSuccess: (arg: any) => void }) => {
    onSuccessHandler = config.onSuccess;
    return () => onSuccessHandler && onSuccessHandler({});
  },
}));

vi.mock("@/lib/api", () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
  AUTH_TIMEOUT_MS: 90_000,
}));

const mockedApi = vi.mocked(api, true);

describe("GoogleButtonComponent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.post.mockReset();
    mockedApi.get.mockReset();
    onSuccessHandler = null;
    process.env.NEXT_PUBLIC_API = "http://api.test";
    sessionStorage.clear();
    localStorage.clear();
    clearPendingSignOut();
  });

  it("stays disabled and opens no Google window before the 18+ confirmation", () => {
    const { rerender } = render(<GoogleButtonComponent />);
    const button = screen.getByRole("button");

    expect(button).toBeDisabled();
    fireEvent.click(button);
    // The mock login calls onSuccess without a code, which shows the error.
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    rerender(<GoogleButtonComponent adultConfirmed />);
    expect(button).not.toBeDisabled();
    fireEvent.click(button);
    return waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
  });

  it("renders default button state", () => {
    render(<GoogleButtonComponent />);
    expect(screen.getByText("Google")).toBeInTheDocument();
  });

  it("authenticates successfully and stores token", async () => {
    mockedApi.post.mockResolvedValue({
      data: {
        access_token: "access",
        refresh_token: "refresh",
        scope: "scope",
        token_type: "Bearer",
        id_token: "id",
        expiry_date: 123,
      },
      status: 200,
    });
    mockedApi.get.mockResolvedValue({ status: 200 });

    render(<GoogleButtonComponent />);

    // Simulate Google OAuth success by invoking the captured handler
    // The mock defined at the top of the file captures the component's onSuccess in onSuccessHandler
    expect(onSuccessHandler).toBeDefined();

    if (onSuccessHandler) {
      await act(async () => {
        await onSuccessHandler?.({ code: "auth-code" });
      });
    }

    await waitFor(() => {
      expect(mockedApi.post).toHaveBeenCalledWith(
        "/users/authenticate/google",
        {
          code: "auth-code",
          env: "web",
          adult_confirmed: true,
          adult_text_version: "2026-12-19",
        },
        { timeout: 90_000 },
      );
      expect(mockedApi.get).toHaveBeenCalledWith("/auth/me", { timeout: 90_000 });
      expect(pushMock).toHaveBeenCalledWith("/location");
    });
  });

  it("sends a pending sign-out first and drops it after the new sign-in, even when it failed", async () => {
    localStorage.setItem(PENDING_SIGN_OUT_KEY, "1");
    mockedApi.post.mockImplementation(async (url: string) => {
      if (url === "/auth/logout") throw new Error("network");
      return { status: 200, data: {} };
    });
    mockedApi.get.mockResolvedValue({ status: 200 });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(<GoogleButtonComponent />);
      await act(async () => {
        await onSuccessHandler?.({ code: "auth-code" });
      });

      await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/location"));
      expect(mockedApi.post.mock.calls.map(([url]) => url)).toEqual([
        "/auth/logout",
        "/users/authenticate/google",
      ]);
      expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  it("shows error when request fails", async () => {
    mockedApi.post.mockRejectedValueOnce(new Error("fail"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<GoogleButtonComponent />);

    fireEvent.click(screen.getByRole("button"));

    if (onSuccessHandler) {
      await act(async () => {
        await onSuccessHandler?.({ code: "auth-code" });
      });
    }

    await waitFor(() => {
      expect(
        screen.getByText(
          "Error on the authentication request, please try again.",
        ),
      ).toBeInTheDocument();
    });
  });

  it("shows error when code is missing", async () => {
    render(<GoogleButtonComponent />);

    fireEvent.click(screen.getByRole("button"));

    if (onSuccessHandler) {
      await act(async () => {
        await onSuccessHandler?.({});
      });
    }

    await waitFor(() => {
      expect(
        screen.getByText(
          "Error on the authentication request, please try again.",
        ),
      ).toBeInTheDocument();
    });
  });

  it("keeps the error inside the button column", async () => {
    render(<GoogleButtonComponent />);
    const button = screen.getByRole("button");

    fireEvent.click(button);

    if (onSuccessHandler) {
      await act(async () => {
        await onSuccessHandler?.({});
      });
    }

    const error = await screen.findByText(
      "Error on the authentication request, please try again.",
    );

    // The error must share the button column. As a sibling in the button row,
    // the error took a third column and squeezed the buttons.
    const column = button.parentElement;
    expect(column).toBe(error.parentElement);
    expect(column).toHaveClass("flex-col");
  });

  it("does not log the OAuth code or the tokens on failure", async () => {
    const axiosError = Object.assign(
      new Error("Request failed with status code 500"),
      {
        config: { data: { code: "SECRET_CODE", env: "web" } },
        response: { data: { access_token: "SECRET_TOKEN" } },
      },
    );
    mockedApi.post.mockRejectedValueOnce(axiosError);
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<GoogleButtonComponent />);

    fireEvent.click(screen.getByRole("button"));

    if (onSuccessHandler) {
      await act(async () => {
        await onSuccessHandler?.({ code: "SECRET_CODE" });
      });
    }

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
    expect(logged).not.toContain("SECRET_CODE");
    expect(logged).not.toContain("SECRET_TOKEN");
    spy.mockRestore();
  });

  it("shows a notice when the code exchange is slow", async () => {
    vi.useFakeTimers();
    try {
      mockedApi.post.mockReturnValue(new Promise(() => {}));

      render(
        <GoogleButtonComponent
          labels={{ idle: "Google", busy: "Autenticando…", slow: "O servidor está iniciando." }}
        />,
      );

      act(() => {
        void onSuccessHandler?.({ code: "auth-code" });
      });
      expect(screen.getByRole("button")).toHaveTextContent("Autenticando…");
      expect(screen.getByRole("button")).toBeDisabled();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(SLOW_NOTICE_MS);
      });
      expect(screen.getByRole("status")).toHaveTextContent("O servidor está iniciando.");
    } finally {
      vi.useRealTimers();
    }
  });
});
