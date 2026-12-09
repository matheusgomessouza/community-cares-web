import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { oauthReturnTarget } from "./i18n/oauthReturn";
import { routing } from "./i18n/routing";

const handleI18nRouting = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const target = oauthReturnTarget(new URL(request.url));
  if (target) return NextResponse.redirect(target);
  return handleI18nRouting(request);
}

export const config = {
  // Skip Next.js internals, Vercel Analytics endpoints and files with an
  // extension, so only page requests get a locale.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
