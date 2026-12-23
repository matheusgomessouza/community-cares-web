"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";

import api from "@/lib/api";
import {
  PENDING_SIGN_OUT_KEY,
  finishPendingSignOut,
  hasPendingSignOut,
  markSignOutPending,
} from "@/lib/pendingSignOut";
import { routing } from "@/i18n/routing";

// The sign-out click waits this long for the server, as the app does. The
// next page sends the request again when it did not finish.
export const SIGN_OUT_WAIT_MS = 10_000;

export type AuthUser = {
  name: string;
  avatarUrl: string;
  provider: string;
};

type AuthState = {
  status: "loading" | "signed-in" | "signed-out";
  user: AuthUser | null;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  status: "signed-out",
  user: null,
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale();
  const [status, setStatus] = useState<AuthState["status"]>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let mounted = true;

    // The cookie of a failed sign-out is still in the browser, and /auth/me
    // would accept it. The site stays signed out until the server deletes it.
    if (hasPendingSignOut()) {
      setUser(null);
      setStatus("signed-out");
      void finishPendingSignOut();
      return () => {
        mounted = false;
      };
    }

    api
      .get("/auth/me")
      .then(({ data }) => {
        // A sign-out that starts while /auth/me is in flight already set the
        // signed-out state, and the late answer must not undo it.
        if (!mounted || hasPendingSignOut()) return;
        if (data && (data.name || data.avatar_url || data.provider)) {
          setUser({
            name: data.name ?? "",
            avatarUrl: data.avatar_url ?? "",
            provider: data.provider ?? "",
          });
          setStatus("signed-in");
        } else {
          setUser(null);
          setStatus("signed-out");
        }
      })
      .catch((error) => {
        if (!mounted) return;
        setUser(null);
        setStatus("signed-out");
        console.error("/auth/me failed", error);
      });

    return () => {
      mounted = false;
    };
  }, [pathname]);

  useEffect(() => {
    const retry = () => {
      void finishPendingSignOut();
    };
    // A sign-out in another tab leaves this tab signed in until the next
    // navigation, and the cookie of that tab is the same cookie.
    const onStorage = (event: StorageEvent) => {
      if (event.key === PENDING_SIGN_OUT_KEY && event.newValue === "1") {
        setUser(null);
        setStatus("signed-out");
      }
    };
    window.addEventListener("online", retry);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const logout = useCallback(async () => {
    markSignOutPending();
    setUser(null);
    setStatus("signed-out");
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([
      finishPendingSignOut(),
      new Promise((resolve) => {
        timer = setTimeout(resolve, SIGN_OUT_WAIT_MS);
      }),
    ]);
    clearTimeout(timer);
    window.location.href =
      locale === routing.defaultLocale ? "/" : `/${locale}`;
  }, [locale]);

  return (
    <AuthContext.Provider value={{ status, user, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
