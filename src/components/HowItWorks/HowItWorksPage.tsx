import { useTranslations } from "next-intl";
import {
  Check,
  CheckCheck,
  MapPin,
  ShieldCheck,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

import { buttonClasses } from "@/components/Site/buttonClasses";
import { SubmitLocationLink } from "@/components/Site/SubmitLocationLink";

const STEPS: ReadonlyArray<{ key: string; icon: LucideIcon }> = [
  { key: "find", icon: UtensilsCrossed },
  { key: "send", icon: MapPin },
  { key: "review", icon: ShieldCheck },
  { key: "publish", icon: CheckCheck },
];

const GUIDELINES = ["contact", "pin", "permission", "privateHomes", "photos"] as const;

export function HowItWorksPage() {
  const t = useTranslations("HowItWorks");

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 pb-8 pt-7 md:px-10 lg:flex-row lg:gap-16 lg:px-20 lg:pb-16 lg:pt-14">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <h1 className="font-sans text-h1 font-bold text-fg lg:text-display-lg">
          {t("title")}
        </h1>
        <p className="max-w-[620px] font-sans text-body text-fg-secondary lg:text-[18px] lg:leading-[27px]">
          {t("intro")}
        </p>

        <section aria-labelledby="steps-title">
          <h2 id="steps-title" className="sr-only">
            {t("stepsTitle")}
          </h2>
          <ol className="flex flex-col md:grid md:grid-cols-2 md:gap-4">
            {STEPS.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex gap-3 border-b border-line py-3.5 md:flex-col md:gap-2.5 md:rounded-lg md:border md:bg-surface-raised md:p-6"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-surface-brand-tint text-action md:h-11 md:w-11 md:rounded-md"
                >
                  <Icon size={22} strokeWidth={2} />
                </span>
                <div className="flex flex-col gap-1 md:gap-2.5">
                  <h3 className="font-sans text-body font-bold text-fg md:text-h4">
                    {t(`steps.${key}.title`)}
                  </h3>
                  <p className="font-sans text-small text-fg-secondary">
                    {t(`steps.${key}.body`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <aside className="flex flex-col gap-4 lg:w-[380px] lg:shrink-0">
        <section
          aria-labelledby="guidelines-title"
          className="flex flex-col gap-2.5 rounded-md border border-line bg-surface-raised p-4 lg:rounded-lg lg:p-6"
        >
          <h2 id="guidelines-title" className="font-sans text-body font-bold text-fg">
            {t("guidelines.title")}
          </h2>
          <ul className="flex flex-col gap-2.5">
            {GUIDELINES.map((key) => (
              <li key={key} className="flex gap-2 font-sans text-small text-neutral-800">
                <Check
                  aria-hidden="true"
                  size={16}
                  strokeWidth={2.5}
                  className="mt-[2.5px] shrink-0 text-action"
                />
                {t(`guidelines.items.${key}`)}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="how-cta-title"
          className="flex flex-col gap-3 rounded-md bg-surface-brand-tint p-5 lg:rounded-lg lg:p-6"
        >
          <h2 id="how-cta-title" className="font-sans text-body font-bold text-fg lg:text-h4">
            {t("cta.title")}
          </h2>
          <p className="font-sans text-small text-neutral-800">{t("cta.body")}</p>
          <SubmitLocationLink className={buttonClasses("primary", "md", "mt-1 w-full")}>
            {t("cta.button")}
          </SubmitLocationLink>
        </section>
      </aside>
    </div>
  );
}
