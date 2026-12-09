"use client";

import { useTranslations } from "next-intl";

import { AuthProvider } from "@/components/Site/AuthProvider";
import { SiteFooter } from "@/components/Site/SiteFooter";
import { SiteHeader } from "@/components/Site/SiteHeader";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Header");
  return (
    <AuthProvider>
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-md bg-surface-raised px-4 py-2 font-sans text-small font-semibold text-action focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline focus:outline-2 focus:outline-line-focus"
      >
        {t("skipToContent")}
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </AuthProvider>
  );
}
