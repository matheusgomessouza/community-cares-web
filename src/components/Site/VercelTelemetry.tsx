"use client";

import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { withoutOAuthParams } from "@/lib/telemetryUrl";

// The locale layout is a server component, and a server component cannot pass
// the beforeSend functions to these client components.
export function VercelTelemetry() {
  return (
    <>
      <Analytics beforeSend={(event) => ({ ...event, url: withoutOAuthParams(event.url) })} />
      <SpeedInsights beforeSend={(data) => ({ ...data, url: withoutOAuthParams(data.url) })} />
    </>
  );
}
