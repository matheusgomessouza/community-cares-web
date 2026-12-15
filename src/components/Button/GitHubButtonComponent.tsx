"use client";

import React, { useRef } from "react";
import api, { AUTH_TIMEOUT_MS } from "@/lib/api";
import { useEffect, useCallback, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { IoLogoGithub } from "react-icons/io";
import { Loader2 } from "lucide-react";
import { buttonClasses } from "@/components/Site/buttonClasses";
import { useSlowNotice } from "@/components/Button/useSlowNotice";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const GITHUB_SCOPES = "read:user user:email";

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

type ButtonLabels = { idle: string; busy: string; slow: string };

export function GitHubButtonComponent({
  labels = {
    idle: "GitHub",
    busy: "Authenticating",
    slow: "The server is starting. This can take up to 1 minute.",
  },
}: {
  labels?: ButtonLabels;
}) {
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [errorOnRequest, setErrorOnRequest] = useState<string | null>(null);
  const params = useSearchParams();
  const router = useRouter();
  const processedRef = useRef(false);
  const slow = useSlowNotice(isAuthenticating);

  const startGithubFlow = useCallback(async () => {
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
  }, []);

  const authenticateWithGithub = useCallback(async () => {
    try {
      const code = params.get("code");
      if (!code) return;
      setIsAuthenticating(true);

      const codeVerifier =
        sessionStorage.getItem("github_code_verifier") || undefined;

      const response = await api.post(
        `/users/authenticate/github`,
        { code, env: "web", code_verifier: codeVerifier },
        { timeout: AUTH_TIMEOUT_MS },
      );

      if (response.status === 200) {
        await api.get("/auth/me", { timeout: AUTH_TIMEOUT_MS });
        sessionStorage.removeItem("github_code_verifier");
        const url = new URL(window.location.href);
        url.searchParams.delete("code");
        window.history.replaceState({}, document.title, url.toString());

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
    }
  }, [params, router]);

  useEffect(() => {
    if (processedRef.current) return;
    if (params.get("code")) {
      processedRef.current = true;
      authenticateWithGithub();
    }
  }, [authenticateWithGithub, params]);

  return (
    <div className="flex w-full min-w-0 flex-col items-stretch gap-2">
      <button
        className={buttonClasses("secondary", "md", "w-full text-[15px] disabled:cursor-wait")}
        type="button"
        disabled={isAuthenticating}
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
            <IoLogoGithub aria-hidden="true" size={20} className="text-neutral-900" />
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
