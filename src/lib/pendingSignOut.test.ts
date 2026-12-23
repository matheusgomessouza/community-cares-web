import { beforeEach, describe, expect, it, vi } from "vitest";

import api from "@/lib/api";
import {
  PENDING_SIGN_OUT_KEY,
  clearPendingSignOut,
  finishPendingSignOut,
  hasPendingSignOut,
  markSignOutPending,
} from "@/lib/pendingSignOut";

vi.mock("@/lib/api", () => ({
  default: { post: vi.fn() },
  AUTH_TIMEOUT_MS: 90_000,
}));

const post = vi.mocked(api.post);

describe("pendingSignOut", () => {
  beforeEach(() => {
    post.mockReset();
    window.localStorage.clear();
    clearPendingSignOut();
  });

  it("sends nothing when no sign-out is pending", async () => {
    await expect(finishPendingSignOut()).resolves.toBe(true);
    expect(post).not.toHaveBeenCalled();
  });

  it("removes the mark after the server answers", async () => {
    post.mockResolvedValue({ status: 200 });
    markSignOutPending();

    await expect(finishPendingSignOut()).resolves.toBe(true);

    expect(post).toHaveBeenCalledWith("/auth/logout", undefined, { timeout: 90_000 });
    expect(window.localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("keeps the mark when the request fails and logs no request data", async () => {
    const error = Object.assign(new Error("Network Error"), { config: { headers: { Cookie: "refresh=secret" } } });
    post.mockRejectedValue(error);
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      markSignOutPending();

      await expect(finishPendingSignOut()).resolves.toBe(false);

      expect(hasPendingSignOut()).toBe(true);
      expect(JSON.stringify(spy.mock.calls)).not.toContain("secret");
    } finally {
      spy.mockRestore();
    }
  });

  it("shares 1 request between callers that wait at the same time", async () => {
    let answer: (value: unknown) => void = () => {};
    post.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    markSignOutPending();

    const first = finishPendingSignOut();
    const second = finishPendingSignOut();
    answer({ status: 200 });

    await expect(Promise.all([first, second])).resolves.toEqual([true, true]);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("still sends the sign-out when the browser blocks the storage", async () => {
    post.mockResolvedValue({ status: 200 });
    const spies = blockStorage();
    try {
      markSignOutPending();

      await expect(finishPendingSignOut()).resolves.toBe(true);

      expect(post).toHaveBeenCalledWith("/auth/logout", undefined, { timeout: 90_000 });
      expect(hasPendingSignOut()).toBe(false);
    } finally {
      spies.forEach((spy) => spy.mockRestore());
    }
  });

  it("works without throwing when the browser blocks the storage", () => {
    const spies = blockStorage();
    try {
      expect(() => markSignOutPending()).not.toThrow();
      expect(hasPendingSignOut()).toBe(true);
      expect(() => clearPendingSignOut()).not.toThrow();
      expect(hasPendingSignOut()).toBe(false);
    } finally {
      spies.forEach((spy) => spy.mockRestore());
    }
  });
});

function blockStorage() {
  return [
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    }),
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    }),
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("blocked");
    }),
  ];
}
