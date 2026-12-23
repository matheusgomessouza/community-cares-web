"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { IoLogoGoogle } from "react-icons/io5";
import { Loader2 } from "lucide-react";
import { providerButtonClasses } from "@/components/Button/providerButtonClasses";
import { useSlowNotice } from "@/components/Button/useSlowNotice";
import { CodeResponse, useGoogleLogin } from "@react-oauth/google";
import api, { AUTH_TIMEOUT_MS } from "@/lib/api";
import { ADULT_TEXT_VERSION } from "@/lib/legal";
import { clearPendingSignOut, finishPendingSignOut } from "@/lib/pendingSignOut";

import * as interfaces from "@/interfaces/index";

type ButtonLabels = { idle: string; busy: string; slow: string };

// Takes the place of the Google button while no Google script may run on the
// page. It has the look of the button before the 18+ confirmation.
export function DisabledGoogleButton({ label }: { label: string }) {
  return (
    <div className="flex w-full min-w-0 flex-col items-stretch gap-2">
      <button className={providerButtonClasses(false)} type="button" disabled>
        <IoLogoGoogle aria-hidden="true" size={20} />
        {label}
      </button>
    </div>
  );
}

export function GoogleButtonComponent({
  adultConfirmed = false,
  labels = {
    idle: "Google",
    busy: "Authenticating",
    slow: "The server is starting. This can take up to 1 minute.",
  },
}: {
  adultConfirmed?: boolean;
  labels?: ButtonLabels;
}) {
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [errorOnRequest, setErrorOnRequest] = useState<boolean>(false);
  const router = useRouter();
  const slow = useSlowNotice(isAuthenticating);

  const handleLogin = useGoogleLogin({
    onSuccess: async (
      codeResponse:
        | interfaces.GoogleCodeAuthProps
        | Omit<CodeResponse, "error" | "error_description" | "error_uri">,
    ) => {
      const { code } = codeResponse;

      if (code) {
        try {
          setIsAuthenticating(true);
          // A pending sign-out must reach the server before the new session
          // replaces the old cookie.
          await finishPendingSignOut();

          await api.post(
            `/users/authenticate/google`,
            {
              code: code,
              env: "web",
              adult_confirmed: true,
              adult_text_version: ADULT_TEXT_VERSION,
            },
            { timeout: AUTH_TIMEOUT_MS },
          );

          // The new cookie replaced the old one, so a resend of the old
          // sign-out would delete the new session.
          clearPendingSignOut();
          await api.get("/auth/me", { timeout: AUTH_TIMEOUT_MS });
          router.push("/location");
        } catch (error) {
          setIsAuthenticating(false);
          setErrorOnRequest(true);
          // Log the message only. The axios error carries config.data, which
          // holds the OAuth code, and response.data, which can hold tokens.
          console.error(
            "Unable to perform code exchange with server:",
            error instanceof Error ? error.message : "unknown error",
          );
        }
      } else {
        setIsAuthenticating(false);
        setErrorOnRequest(true);
      }
    },
    flow: "auth-code",
  });

  return (
    <div className="flex w-full min-w-0 flex-col items-stretch gap-2">
      <button
        className={providerButtonClasses(isAuthenticating)}
        type="button"
        disabled={isAuthenticating || !adultConfirmed}
        onClick={() => {
          if (adultConfirmed) handleLogin();
        }}
      >
        {isAuthenticating ? (
          <>
            <Loader2 aria-hidden="true" size={20} className="animate-spin" />
            {labels.busy}
          </>
        ) : (
          <>
            <IoLogoGoogle aria-hidden="true" size={20} />
            {labels.idle}
          </>
        )}
      </button>
      {slow && (
        <p role="status" className="text-center font-sans text-small text-fg-secondary">
          {labels.slow}
        </p>
      )}
      {errorOnRequest && (
        <p role="alert" className="text-center font-sans text-small font-semibold text-status-danger">
          Error on the authentication request, please try again.
        </p>
      )}
    </div>
  );
}
