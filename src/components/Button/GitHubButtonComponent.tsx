"use client";

import React, { useRef } from "react";
import api, { AUTH_TIMEOUT_MS } from "@/lib/api";
import { useEffect, useCallback, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { IoLogoGithub } from "react-icons/io";
import { Loader2 } from "lucide-react";
import { providerButtonClasses } from "@/components/Button/providerButtonClasses";
import { useSlowNotice } from "@/components/Button/useSlowNotice";
import { ADULT_TEXT_VERSION } from "@/lib/legal";
import { clearPendingSignOut, finishPendingSignOut } from "@/lib/pendingSignOut";
import { withoutOAuthParams } from "@/lib/telemetryUrl";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const GITHUB_SCOPES = "read:user user:email";
const ADULT_CONFIRMATION_KEY = "github_adult_text_version";

async function sha256(buffer: ArrayBuffer) {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return new Uint8Array(digest);
}
function base64UrlEncode(buffer: Uint8Array) {
  return btoa(String.fromCharCode(...Array.from(buffer)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
async function generateCodeChallenge(verifier: string) {
  const enc = new TextEncoder().encode(verifier);
  const hashed = await sha256(enc.buffer);
  return base64UrlEncode(hashed);
}
function generateRandomString(length = 64) {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return base64UrlEncode(array).slice(0, length);
}

type ButtonLabels = { idle: string; busy: string; slow: string; adultMissing: string };

// Removes what a GitHub return leaves in the tab: the code in the URL, the
// PKCE verifier and the 18+ confirmation. The sign-in page loads the Google
// script only after this, so that script cannot read them.
function closeGithubReturn() {
  try {
    sessionStorage.removeItem("github_code_verifier");
    sessionStorage.removeItem(ADULT_CONFIRMATION_KEY);
  } catch {
    // A browser that blocks sessionStorage holds no verifier, and the Google
    // script cannot read the storage either. The URL must still be cleaned,
    // or the Google button stays disabled.
  }
  window.history.replaceState({}, document.title, withoutOAuthParams(window.location.href));
}

export function GitHubButtonComponent({
  adultConfirmed = false,
  labels = {
    idle: "GitHub",
    busy: "Authenticating",
    slow: "The server is starting. This can take up to 1 minute.",
    adultMissing: "Confirm that you are 18 or older, then try again.",
  },
  onReturnClosed,
}: {
  adultConfirmed?: boolean;
  labels?: ButtonLabels;
  onReturnClosed?: () => void;
}) {
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [errorOnRequest, setErrorOnRequest] = useState<string | null>(null);
  const params = useSearchParams();
  const router = useRouter();
  const processedRef = useRef(false);
  const slow = useSlowNotice(isAuthenticating);

  const startGithubFlow = useCallback(async () => {
    if (!adultConfirmed) return;
    const clientId =
      process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID ||
      process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID_DEV;
    if (!clientId) {
      console.error(
        "Missing GitHub OAuth client ID. Set NEXT_PUBLIC_GITHUB_CLIENT_ID or NEXT_PUBLIC_GITHUB_CLIENT_ID_DEV."
      );
      setErrorOnRequest("Configuração de OAuth ausente. Contate o suporte.");
      return;
    }

    try {
      setIsAuthenticating(true);
      const codeVerifier = generateRandomString(96);
      const codeChallenge = await generateCodeChallenge(codeVerifier);

      sessionStorage.setItem("github_code_verifier", codeVerifier);
      // The page reloads on the way back from GitHub, so the 18+ confirmation
      // of this click waits in the session storage, as the PKCE verifier does.
      sessionStorage.setItem(ADULT_CONFIRMATION_KEY, ADULT_TEXT_VERSION);

      const params = new URLSearchParams({
        client_id: clientId,
        scope: GITHUB_SCOPES,
        response_type: "code",
        code_challenge: codeChallenge,
        code_challenge_method: "S256",
      });

      window.location.href = `${GITHUB_AUTHORIZE_URL}?${params.toString()}`;
    } catch (err) {
      console.error("Failed to start GitHub OAuth flow", err);
      setErrorOnRequest("Erro ao iniciar autenticação. Tente novamente.");
      setIsAuthenticating(false);
    }
  }, [adultConfirmed]);

  const authenticateWithGithub = useCallback(async () => {
    let signedIn = false;
    try {
      const code = params.get("code");
      if (!code) return;
      // 1 confirmation serves 1 return from GitHub. A code that reaches this
      // tab without a click on the button here gets no exchange.
      const adultTextVersion = sessionStorage.getItem(ADULT_CONFIRMATION_KEY);
      sessionStorage.removeItem(ADULT_CONFIRMATION_KEY);
      if (!adultTextVersion) {
        setErrorOnRequest(labels.adultMissing);
        return;
      }
      setIsAuthenticating(true);
      // A pending sign-out must reach the server before the new session
      // replaces the old cookie.
      await finishPendingSignOut();

      const codeVerifier =
        sessionStorage.getItem("github_code_verifier") || undefined;

      const response = await api.post(
        `/users/authenticate/github`,
        {
          code,
          env: "web",
          code_verifier: codeVerifier,
          adult_confirmed: true,
          adult_text_version: adultTextVersion,
        },
        { timeout: AUTH_TIMEOUT_MS },
      );

      if (response.status === 200) {
        // The new cookie replaced the old one, so a resend of the old
        // sign-out would delete the new session.
        clearPendingSignOut();
        await api.get("/auth/me", { timeout: AUTH_TIMEOUT_MS });
        sessionStorage.removeItem("github_code_verifier");
        const url = new URL(window.location.href);
        url.searchParams.delete("code");
        window.history.replaceState({}, document.title, url.toString());

        signedIn = true;
        router.push("/location");
      } else {
        console.error(
          "Unexpected response from /users/authenticate/github",
          response.status,
        );
        setErrorOnRequest("Falha na autenticação. Tente novamente.");
      }
    } catch (error) {
      // Log the message only. The axios error carries config.data, which holds
      // the PKCE code_verifier, and response.data, which can hold tokens.
      console.error(
        "Unable to retrieve access_token from Community Cares Server [authenticateWithGithub]",
        error instanceof Error ? error.message : "unknown error",
      );
      setErrorOnRequest("Erro na autenticação. Verifique e tente novamente.");
    } finally {
      setIsAuthenticating(false);
      if (!signedIn) {
        closeGithubReturn();
        onReturnClosed?.();
      }
    }
  }, [labels.adultMissing, onReturnClosed, params, router]);

  useEffect(() => {
    if (processedRef.current) return;
    if (params.get("code")) {
      processedRef.current = true;
      authenticateWithGithub();
    } else if (params.has("code") || params.has("error")) {
      // GitHub refused the sign-in, or the user cancelled it there. An empty
      // code has nothing to exchange, but the page still waits for this close.
      processedRef.current = true;
      closeGithubReturn();
      onReturnClosed?.();
    }
  }, [authenticateWithGithub, onReturnClosed, params]);

  return (
    <div className="flex w-full min-w-0 flex-col items-stretch gap-2">
      <button
        className={providerButtonClasses(isAuthenticating)}
        type="button"
        disabled={isAuthenticating || !adultConfirmed}
        onClick={async () => {
          await startGithubFlow();
        }}
      >
        {isAuthenticating ? (
          <>
            <Loader2 aria-hidden="true" size={20} className="animate-spin" />
            {labels.busy}
          </>
        ) : (
          <>
            <IoLogoGithub aria-hidden="true" size={20} />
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
          {errorOnRequest}
        </p>
      )}
    </div>
  );
}
