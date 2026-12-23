"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { GoogleOAuthProvider } from "@react-oauth/google";

import { GitHubButtonComponent } from "@/components/Button/GitHubButtonComponent";
import { GoogleButtonComponent } from "@/components/Button/GoogleButtonComponent";

export function SignInOptions({ googleClientId }: { googleClientId?: string }) {
  const t = useTranslations("SignIn");
  // ADR-002: the service is for adults. The box starts unchecked on every
  // visit, as in the app.
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const labels = { busy: t("busy"), slow: t("slow") };

  return (
    <div className="flex flex-col gap-3 pt-1">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line bg-surface-raised px-3 py-2.5 font-sans text-small font-medium text-fg">
        <input
          type="checkbox"
          checked={adultConfirmed}
          onChange={(event) => setAdultConfirmed(event.target.checked)}
          className="h-5 w-5 shrink-0 cursor-pointer accent-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
        />
        {t("adultConfirm")}
      </label>
      <div className="flex flex-col gap-2.5">
        {googleClientId ? (
          <GoogleOAuthProvider clientId={googleClientId}>
            <GoogleButtonComponent adultConfirmed={adultConfirmed} labels={{ idle: t("google"), ...labels }} />
          </GoogleOAuthProvider>
        ) : null}
        <GitHubButtonComponent
          adultConfirmed={adultConfirmed}
          labels={{ idle: t("github"), ...labels, adultMissing: t("adultMissing") }}
        />
      </div>
    </div>
  );
}
