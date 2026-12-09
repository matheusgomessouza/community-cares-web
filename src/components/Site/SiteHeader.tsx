"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";

import { Link, usePathname } from "@/i18n/navigation";
import { useAuth, type AuthUser } from "./AuthProvider";
import { buttonClasses } from "./buttonClasses";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { SubmitLocationLink } from "./SubmitLocationLink";

// The open mobile menu covers the page, but the page content stays in the tab
// order. The menu keeps the header (logo, language switcher, close button)
// active and makes every element outside the header inert.
function outsideOf(header: HTMLElement | null): HTMLElement[] {
  const outside: HTMLElement[] = [];
  let node: HTMLElement | null = header;
  while (node && node !== document.body) {
    const current: HTMLElement = node;
    const parent: HTMLElement | null = current.parentElement;
    if (!parent) break;
    Array.from(parent.children).forEach((sibling) => {
      if (sibling !== current && sibling instanceof HTMLElement && !sibling.hasAttribute("inert")) {
        outside.push(sibling);
      }
    });
    node = parent;
  }
  return outside;
}

const NAV = [
  { key: "howItWorks", href: "/how-it-works" },
  { key: "about", href: "/about" },
  { key: "testimonials", href: "/testimonials" },
] as const;

function Avatar({ user, size }: { user: AuthUser; size: number }) {
  if (user.avatarUrl) {
    return (
      <Image
        src={user.avatarUrl}
        alt=""
        width={size}
        height={size}
        className="rounded-full object-cover"
      />
    );
  }
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="flex items-center justify-center rounded-full bg-surface-brand-tint font-sans text-caption font-bold text-action"
    >
      {initials || "?"}
    </span>
  );
}

function UserMenu({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const t = useTranslations("Header");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={t("accountMenu")}
        className="flex h-11 items-center gap-2 rounded-md px-1.5 font-sans text-small font-semibold text-fg hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
      >
        <Avatar user={user} size={32} />
        <span className="max-w-[160px] truncate">{user.name}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`text-fg-secondary transition-transform duration-fast ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div id="account-menu" className="absolute right-0 mt-2 w-48 rounded-md border border-line bg-surface-raised py-1 shadow-[0_8px_24px_rgba(26,21,18,0.12)]">
          {user.provider && (
            <p className="px-4 py-2 font-sans text-caption text-fg-secondary">
              {user.provider}
            </p>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left font-sans text-small font-semibold text-fg hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus"
          >
            <LogOut size={16} aria-hidden="true" />
            {t("logout")}
          </button>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const t = useTranslations("Header");
  const pathname = usePathname();
  const { status, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // From 1024 px the panel and the menu button are hidden, but menuOpen stays true.
  // Without this close, the page stays inert and no visible control opens it again.
  useEffect(() => {
    if (!menuOpen || typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    close();
    // Safari 13 and older have only addListener. A missing addEventListener throws
    // inside the effect, and React then unmounts the whole page.
    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", close);
      return () => desktop.removeEventListener("change", close);
    }
    desktop.addListener(close);
    return () => desktop.removeListener(close);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const button = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const inertElements = outsideOf(headerRef.current);
    inertElements.forEach((element) => element.setAttribute("inert", ""));
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      inertElements.forEach((element) => element.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [menuOpen]);

  const signedInUser = status === "signed-in" ? user : null;
  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full border-b border-line bg-surface-raised">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 lg:h-16 lg:gap-6 lg:px-6">
        <Link
          href="/"
          aria-label={t("home")}
          className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-line-focus"
        >
          <span className="lg:hidden">
            <Logo size="sm" />
          </span>
          <span className="hidden lg:block">
            <Logo size="md" />
          </span>
        </Link>

        <nav aria-label={t("mainNav")} className="hidden flex-1 px-4 lg:block">
          <ul className="flex items-center gap-6">
            {NAV.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className={`rounded-sm py-2 font-sans text-small font-semibold transition-colors duration-fast hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus ${isCurrent(item.href) ? "text-action" : "text-fg-secondary"}`}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          <SubmitLocationLink className={buttonClasses("primary", "sm")}>
            {t("submit")}
          </SubmitLocationLink>
          {signedInUser && <UserMenu user={signedInUser} onLogout={logout} />}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher compact />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
            className="flex h-11 w-11 items-center justify-center rounded-md border border-line-strong text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
          >
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="fixed inset-x-0 bottom-0 top-14 z-40 flex flex-col overflow-y-auto bg-surface-raised lg:hidden"
        >
          <nav aria-label={t("mainNav")} className="flex-1 px-5 py-6">
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex h-12 items-center rounded-md px-3 font-sans text-h4 font-semibold hover:bg-surface-sunken focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus ${isCurrent(item.href) ? "text-action" : "text-fg"}`}
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
            <SubmitLocationLink
              onClick={() => setMenuOpen(false)}
              className={buttonClasses("primary", "md", "mt-6 w-full")}
            >
              {t("submit")}
            </SubmitLocationLink>
          </nav>

          {signedInUser && (
            <div className="flex items-center justify-between border-t border-line px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar user={signedInUser} size={40} />
                <div className="min-w-0">
                  <p className="truncate font-sans text-small font-semibold text-fg">
                    {signedInUser.name}
                  </p>
                  {signedInUser.provider && (
                    <p className="font-sans text-caption text-fg-secondary">
                      {signedInUser.provider}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className={buttonClasses("secondary", "sm")}
              >
                <LogOut size={16} aria-hidden="true" />
                {t("logout")}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
