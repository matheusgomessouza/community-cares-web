import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  BadgeCheck,
  Cross,
  HandHeart,
  HeartHandshake,
  House,
  MapPin,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/Site/buttonClasses";
import { SubmitLocationLink } from "@/components/Site/SubmitLocationLink";

const container = "mx-auto w-full max-w-[1440px] px-5 md:px-10 lg:px-20";
const eyebrow =
  "font-sans text-caption font-bold uppercase tracking-[1.4px] text-action";
const sectionTitle = "font-sans text-h2 font-bold text-fg lg:text-h1";
const textLink =
  "inline-flex items-center gap-1.5 self-start rounded-sm font-sans text-small font-bold text-action underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";

function IconCircle({
  icon: Icon,
  size,
  className,
}: {
  icon: LucideIcon;
  size: number;
  className: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full ${className}`}
    >
      <Icon size={Math.round(size / 2)} strokeWidth={2} />
    </span>
  );
}

const TRUST = [
  { key: "checked", icon: BadgeCheck },
  { key: "types", icon: MapPin },
  { key: "free", icon: HeartHandshake },
] as const;

const STEPS = ["submit", "review", "publish"] as const;

const TYPES = [
  { key: "communityKitchen", icon: UtensilsCrossed },
  { key: "solidarityKitchen", icon: HandHeart },
  { key: "shelter", icon: House },
  { key: "hospital", icon: Cross },
] as const;

export function LandingPage() {
  const t = useTranslations("Landing");

  return (
    <>
      <section aria-labelledby="hero-title" className="bg-surface-brand-tint">
        <div
          className={`${container} flex flex-col gap-7 pb-10 pt-8 lg:flex-row lg:items-center lg:gap-16 lg:pb-[72px] lg:pt-16`}
        >
          <div className="flex flex-1 flex-col gap-4 lg:gap-5">
            <p className={eyebrow}>{t("hero.eyebrow")}</p>
            <h1
              id="hero-title"
              className="max-w-[560px] font-brand text-display text-neutral-900 md:text-display-md lg:text-display-lg"
            >
              {t("hero.title")}
            </h1>
            <p className="max-w-[560px] font-sans text-body text-neutral-800 lg:text-[18px] lg:leading-[27px]">
              {t("hero.body")}
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <SubmitLocationLink
                className={buttonClasses("primary", "md", "w-full sm:w-[200px]")}
              >
                {t("hero.primary")}
              </SubmitLocationLink>
              <Link
                href="/how-it-works"
                className={buttonClasses("secondary", "md", "w-full sm:w-[180px]")}
              >
                {t("hero.secondary")}
              </Link>
            </div>
            <p className="font-sans text-[13px] leading-5 text-fg-secondary">
              {t("hero.note")}
            </p>
          </div>

          <div className="w-full overflow-hidden rounded-xl border border-line sm:max-w-[560px] lg:hidden">
            <Image
              src="/images/landing/map-preview.webp"
              alt={t("hero.mapAlt")}
              width={640}
              height={440}
              sizes="100vw"
              className="h-[220px] w-full object-cover sm:h-[383px]"
            />
          </div>
          <div className="hidden shrink-0 rounded-[44px] bg-neutral-900 p-2.5 shadow-[0_24px_48px_rgba(28,25,23,0.25)] lg:block">
            <Image
              src="/images/landing/app-map-phone.webp"
              alt={t("hero.phoneAlt")}
              width={720}
              height={1240}
              sizes="360px"
              className="h-[620px] w-[360px] rounded-[34px]"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="trust-title" className="bg-surface-inverse">
        <h2 id="trust-title" className="sr-only">
          {t("trust.title")}
        </h2>
        <ul
          className={`${container} grid gap-5 py-8 md:py-10 lg:grid-cols-3 lg:gap-12`}
        >
          {TRUST.map(({ key, icon }) => (
            <li key={key} className="flex items-start gap-3.5">
              <IconCircle
                icon={icon}
                size={40}
                className="bg-neutral-800 text-brand-300"
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-sans text-body font-bold text-fg-on-inverse">
                  {t(`trust.${key}.title`)}
                </h3>
                <p className="font-sans text-small text-neutral-300">
                  {t(`trust.${key}.body`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-title">
        <div
          className={`${container} flex flex-col gap-5 py-10 lg:gap-8 lg:py-20`}
        >
          <div className="flex flex-col gap-3">
            <p className={eyebrow}>{t("how.eyebrow")}</p>
            <h2 id="how-title" className={sectionTitle}>
              {t("how.title")}
            </h2>
          </div>
          <ol className="grid gap-3 md:grid-cols-3 lg:gap-6">
            {STEPS.map((key, index) => (
              <li
                key={key}
                className="flex flex-col gap-3 rounded-lg border border-line bg-surface-raised p-6"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-brand-tint font-sans text-body font-bold text-action"
                >
                  {index + 1}
                </span>
                <h3 className="font-sans text-h4 font-bold text-fg">
                  {t(`how.steps.${key}.title`)}
                </h3>
                <p className="font-sans text-small text-fg-secondary">
                  {t(`how.steps.${key}.body`)}
                </p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className={textLink}>
            {t("how.link")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="types-title" className="bg-surface-raised">
        <div
          className={`${container} flex flex-col gap-5 py-10 lg:gap-8 lg:py-20`}
        >
          <div className="flex flex-col gap-3">
            <p className={eyebrow}>{t("types.eyebrow")}</p>
            <h2 id="types-title" className={sectionTitle}>
              {t("types.title")}
            </h2>
          </div>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {TYPES.map(({ key, icon }) => (
              <li
                key={key}
                className="flex items-center gap-3.5 rounded-lg bg-surface-canvas p-4 lg:flex-col lg:items-start lg:gap-3 lg:p-6"
              >
                <IconCircle
                  icon={icon}
                  size={48}
                  className="bg-surface-brand-tint text-action"
                />
                <div className="flex flex-col gap-1">
                  <h3 className="font-sans text-body font-bold text-fg">
                    {t(`types.${key}.title`)}
                  </h3>
                  <p className="font-sans text-small text-fg-secondary">
                    {t(`types.${key}.body`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="cta-title" className="bg-action">
        <div
          className={`${container} flex flex-col items-start gap-5 py-10 md:flex-row md:items-center md:justify-between md:gap-10 lg:py-14`}
        >
          <div className="flex flex-col gap-2">
            <h2
              id="cta-title"
              className="font-sans text-h2 font-bold text-fg-on-action lg:text-h1"
            >
              {t("cta.title")}
            </h2>
            <p className="font-sans text-body text-fg-on-action">
              {t("cta.body")}
            </p>
          </div>
          <SubmitLocationLink
            className={buttonClasses(
              "secondary",
              "md",
              "w-full shrink-0 border-transparent md:w-[220px]",
              { onAction: true },
            )}
          >
            {t("cta.button")}
          </SubmitLocationLink>
        </div>
      </section>
    </>
  );
}
