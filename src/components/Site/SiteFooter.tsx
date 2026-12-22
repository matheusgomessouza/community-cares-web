"use client";

import { useLocale, useTranslations } from "next-intl";
import { Globe } from "lucide-react";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { Logo } from "./Logo";
import { SubmitLocationLink } from "./SubmitLocationLink";

const linkClass =
  "flex min-h-10 items-center self-start rounded-sm font-sans md:min-h-0 text-small text-neutral-200 transition-colors duration-fast hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300";

const legalLinkClass =
  "flex min-h-10 items-center rounded-sm font-sans text-caption text-neutral-300 transition-colors duration-fast hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300 md:min-h-0";

function LanguageLinks() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <div role="group" aria-label={t("label")} className="flex items-center gap-2.5">
      <Globe size={16} aria-hidden="true" className="text-neutral-400" />
      {routing.locales.map((option) => {
        const active = option === locale;
        return (
          <Link
            key={option}
            href={pathname}
            locale={option}
            lang={option}
            aria-current={active ? "true" : undefined}
            className={`rounded-sm font-sans text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300 ${active ? "font-bold text-fg-on-inverse" : "font-medium text-neutral-400 hover:text-neutral-200"}`}
          >
            {t(option)}
          </Link>
        );
      })}
    </div>
  );
}

export function SiteFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Header");
  const year = new Date().getFullYear();

  return (
    <footer className="bg-surface-inverse">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-8 px-6 py-8 md:px-10 md:py-12 lg:flex-row lg:gap-16 lg:px-16 lg:py-14">
          <div className="flex flex-1 flex-col gap-3.5">
            <Link
              href="/"
              aria-label={nav("home")}
              className="self-start rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-300"
            >
              <span className="lg:hidden">
                <Logo size="md" inverse />
              </span>
              <span className="hidden lg:block">
                <Logo size="lg" inverse />
              </span>
            </Link>
            <p className="max-w-[340px] font-sans text-caption leading-[19px] text-neutral-300 lg:text-small lg:leading-[22px]">
              {t("tagline")}
            </p>
          </div>

          <div className="flex flex-col gap-8 sm:flex-row sm:gap-16 lg:gap-20">
            <nav aria-labelledby="footer-navigate" className="flex flex-col gap-0.5 lg:w-[200px] md:gap-2.5">
              <h2
                id="footer-navigate"
                className="font-sans text-caption font-bold uppercase tracking-[1px] text-neutral-400"
              >
                {t("navigate")}
              </h2>
              <Link href="/how-it-works" className={linkClass}>
                {nav("howItWorks")}
              </Link>
              <Link href="/about" className={linkClass}>
                {nav("about")}
              </Link>
              <Link href="/testimonials" className={linkClass}>
                {nav("testimonials")}
              </Link>
            </nav>
            <nav aria-labelledby="footer-participate" className="flex flex-col gap-0.5 lg:w-[200px] md:gap-2.5">
              <h2
                id="footer-participate"
                className="font-sans text-caption font-bold uppercase tracking-[1px] text-neutral-400"
              >
                {t("participate")}
              </h2>
              <SubmitLocationLink className={linkClass}>
                {t("submit")}
              </SubmitLocationLink>
              <Link href="/sign-in" className={linkClass}>
                {t("signIn")}
              </Link>
            </nav>
          </div>
        </div>

        <div className="h-px bg-white/15" />

        <div className="flex flex-col gap-4 px-6 py-6 md:flex-row md:items-center md:justify-between md:px-10 lg:px-16">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
            <p className="font-sans text-caption text-neutral-400">
              {t("legal", { year })}
            </p>
            <nav aria-label={t("legalNav")} className="flex items-center gap-4">
              <Link href="/privacy" className={legalLinkClass}>
                {t("privacy")}
              </Link>
              <Link href="/terms" className={legalLinkClass}>
                {t("terms")}
              </Link>
            </nav>
          </div>
          <LanguageLinks />
        </div>
      </div>
    </footer>
  );
}
