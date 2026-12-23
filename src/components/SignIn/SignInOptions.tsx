"use client";

import { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { GoogleOAuthProvider } from "@react-oauth/google";

import { GitHubButtonComponent } from "@/components/Button/GitHubButtonComponent";
import { DisabledGoogleButton, GoogleButtonComponent } from "@/components/Button/GoogleButtonComponent";

export function SignInOptions({ googleClientId }: { googleClientId?: string }) {
  const t = useTranslations("SignIn");
  // ADR-002: the service is for adults. The box starts unchecked on every
  // visit, as in the app.
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const params = useSearchParams();
  // GitHub sends the sign-in back to this page with ?code= or ?error=, and
  // the tab keeps the PKCE verifier in sessionStorage. GoogleOAuthProvider
  // loads the Google script on mount, and that script can read both. The
  // provider waits until the GitHub button removes them. A load on click is
  // not possible: Google opens a popup, and browsers block a popup that
  // opens after an async script load.
  const [githubReturnOpen, setGithubReturnOpen] = useState(
    () => Boolean(params?.has("code") || params?.has("error")),
  );
  const onGithubReturnClosed = useCallback(() => setGithubReturnOpen(false), []);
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
        {googleClientId && githubReturnOpen ? <DisabledGoogleButton label={t("google")} /> : null}
        {googleClientId && !githubReturnOpen ? (
          <GoogleOAuthProvider clientId={googleClientId}>
            <GoogleButtonComponent adultConfirmed={adultConfirmed} labels={{ idle: t("google"), ...labels }} />
          </GoogleOAuthProvider>
        ) : null}
        <GitHubButtonComponent
          adultConfirmed={adultConfirmed}
          labels={{ idle: t("github"), ...labels, adultMissing: t("adultMissing") }}
          onReturnClosed={onGithubReturnClosed}
        />
      </div>
    </div>
  );
}
