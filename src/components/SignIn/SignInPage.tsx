import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { BadgeCheck, MapPin, Smartphone, type LucideIcon } from "lucide-react";

import { GitHubButtonComponent } from "@/components/Button/GitHubButtonComponent";
import { GoogleButtonComponent } from "@/components/Button/GoogleButtonComponent";
import { WakeApi } from "@/components/SignIn/WakeApi";
import { Link } from "@/i18n/navigation";

const POINTS: ReadonlyArray<{ key: string; icon: LucideIcon }> = [
  { key: "checked", icon: BadgeCheck },
  { key: "contact", icon: MapPin },
  { key: "phone", icon: Smartphone },
];

const legalLinkClass =
  "rounded-sm text-action underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";

export function SignInPage() {
  const t = useTranslations("SignIn");
  // Without a client id, the Google script throws "Missing required parameter
  // client_id" and React removes the whole page, header included.
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 py-7 md:px-10 lg:flex-row lg:items-center lg:gap-20 lg:px-20 lg:py-[72px]">
      <div className="flex min-w-0 flex-1 flex-col gap-3 lg:gap-5">
        <p className="font-sans text-caption font-bold uppercase tracking-[1.4px] text-action">
          {t("eyebrow")}
        </p>
        <h1 className="max-w-[620px] font-brand text-display text-neutral-900 md:text-display-md lg:text-display-lg">
          {t("title")}
        </h1>
        <p className="max-w-[560px] font-sans text-body text-fg-secondary lg:text-[18px] lg:leading-[27px]">
          {t("body")}
        </p>
        <ul aria-label={t("pointsLabel")} className="flex flex-col gap-2.5 pt-2 lg:gap-3.5">
          {POINTS.map(({ key, icon: Icon }) => (
            <li
              key={key}
              className="flex items-center gap-2.5 font-sans text-small text-neutral-800 lg:gap-3 lg:text-body"
            >
              <Icon aria-hidden="true" size={20} strokeWidth={2} className="shrink-0 text-action" />
              {t(`points.${key}`)}
            </li>
          ))}
        </ul>
      </div>

      <WakeApi />
      <section
        aria-labelledby="sign-in-card-title"
        className="flex flex-col gap-4 border-t border-line pt-5 lg:w-[460px] lg:shrink-0 lg:rounded-lg lg:border lg:bg-surface-raised lg:p-8"
      >
        <div className="flex flex-col gap-1.5">
          <h2 id="sign-in-card-title" className="font-sans text-h3 font-bold text-fg lg:text-[22px] lg:leading-[28px]">
            {t("card.title")}
          </h2>
          <p className="font-sans text-small text-fg-secondary">{t("card.body")}</p>
        </div>
        <Suspense fallback={<p className="font-sans text-small text-fg-secondary">{t("loading")}</p>}>
          <div className="flex flex-col gap-2.5 pt-1">
            {googleClientId ? (
              <GoogleOAuthProvider clientId={googleClientId}>
                <GoogleButtonComponent labels={{ idle: t("google"), busy: t("busy"), slow: t("slow") }} />
              </GoogleOAuthProvider>
            ) : null}
            <GitHubButtonComponent labels={{ idle: t("github"), busy: t("busy"), slow: t("slow") }} />
          </div>
        </Suspense>
        <p className="border-t border-line pt-4 font-sans text-caption text-fg-secondary">
          {t.rich("legal", {
            terms: (chunks) => (
              <Link href="/terms" className={legalLinkClass}>
                {chunks}
              </Link>
            ),
            privacy: (chunks) => (
              <Link href="/privacy" className={legalLinkClass}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </section>
    </div>
  );
}
