"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";

import api from "@/lib/api";
import { routing } from "@/i18n/routing";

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

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (!mounted) return;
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

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed", error);
    }
    setUser(null);
    setStatus("signed-out");
    window.location.href =
      locale === routing.defaultLocale ? "/" : `/${locale}`;
  }, [locale]);

  return (
    <AuthContext.Provider value={{ status, user, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
