import { useTranslations } from "next-intl";
import { ArrowRight, Heart, ShieldCheck, Users, type LucideIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";

const SECTIONS = ["what", "review", "where"] as const;

const VALUES: ReadonlyArray<{ key: string; icon: LucideIcon }> = [
  { key: "care", icon: Heart },
  { key: "volunteers", icon: Users },
  { key: "free", icon: ShieldCheck },
];

export function AboutPage() {
  const t = useTranslations("About");

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 pb-8 pt-7 md:px-10 lg:flex-row lg:gap-16 lg:px-20 lg:pb-16 lg:pt-14">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <h1 className="font-brand text-display text-neutral-900 md:text-display-md lg:text-display-lg">
          {t("title")}
        </h1>
        <p className="max-w-[640px] font-sans text-body text-neutral-800 lg:text-[20px] lg:leading-[30px]">
          {t("lead")}
        </p>
        <div className="flex flex-col gap-5 md:flex-row md:gap-8 lg:pt-6">
          {SECTIONS.map((key) => (
            <section
              key={key}
              aria-labelledby={`about-${key}`}
              className="flex flex-1 flex-col gap-1.5"
            >
              <h2 id={`about-${key}`} className="font-sans text-h4 font-bold text-fg">
                {t(`sections.${key}.title`)}
              </h2>
              <p className="font-sans text-small text-fg-secondary">
                {t(`sections.${key}.body`)}
              </p>
            </section>
          ))}
        </div>
      </div>

      <aside className="flex flex-col gap-5 lg:w-[400px] lg:shrink-0 lg:gap-6">
        <ul
          aria-label={t("values.label")}
          className="flex flex-col gap-2.5 rounded-md bg-surface-sunken p-4"
        >
          {VALUES.map(({ key, icon: Icon }) => (
            <li
              key={key}
              className="flex items-center gap-2.5 font-sans text-small font-medium text-neutral-800"
            >
              <Icon aria-hidden="true" size={18} strokeWidth={2} className="shrink-0 text-action" />
              {t(`values.items.${key}`)}
            </li>
          ))}
        </ul>

        <section
          aria-labelledby="about-cta-title"
          className="flex flex-col gap-2 lg:rounded-lg lg:border lg:border-line lg:bg-surface-raised lg:p-6"
        >
          <h2 id="about-cta-title" className="font-sans text-body font-bold text-fg">
            {t("cta.title")}
          </h2>
          <Link
            href="/how-it-works"
            className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-sm font-sans text-small font-semibold text-action underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
          >
            {t("cta.link")}
            <ArrowRight aria-hidden="true" size={16} strokeWidth={2} />
          </Link>
        </section>
      </aside>
    </div>
  );
}
