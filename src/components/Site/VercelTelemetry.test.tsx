import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

import { VercelTelemetry } from "./VercelTelemetry";

// Vitest does not apply vi.mock inside node_modules, so the Next component
// cannot get a route from a mocked next/navigation and injects nothing. The
// mock renders the package's React component, which the Next component wraps,
// with a fixed route. The beforeSend still goes through the real package.
vi.mock("@vercel/speed-insights/next", async () => {
  const { SpeedInsights } = await import("@vercel/speed-insights/react");
  return {
    SpeedInsights: (props: Parameters<typeof SpeedInsights>[0]) => (
      <SpeedInsights {...props} route="/[locale]/sign-in" />
    ),
  };
});

const RETURN_URL = "https://community-cares-web.vercel.app/sign-in?code=abc123&state=xyz789";

type Queued = [string, unknown];

// Both packages queue their beforeSend in window.vaq and window.siq for the
// script they load. The test reads the function that the real packages queue.
function queuedBeforeSend(queue: "vaq" | "siq") {
  const entries = ((window as any)[queue] ?? []) as Queued[];
  const entry = entries.find(([action]) => action === "beforeSend");
  if (!entry) throw new Error(`no beforeSend in window.${queue}`);
  return entry[1] as (event: { type: string; url: string }) => { type: string; url: string } | null;
}

describe("VercelTelemetry", () => {
  afterEach(() => {
    for (const key of ["va", "vaq", "si", "siq"]) delete (window as any)[key];
    document.head.querySelectorAll("script").forEach((script) => script.remove());
  });

  it("removes the OAuth code from the Web Analytics page views", () => {
    render(<VercelTelemetry />);

    const sent = queuedBeforeSend("vaq")({ type: "pageview", url: RETURN_URL });

    expect(sent).toEqual({ type: "pageview", url: "https://community-cares-web.vercel.app/sign-in" });
  });

  it("removes the OAuth code from the Speed Insights data points", () => {
    render(<VercelTelemetry />);

    const sent = queuedBeforeSend("siq")({ type: "vital", url: RETURN_URL });

    expect(sent).toEqual({ type: "vital", url: "https://community-cares-web.vercel.app/sign-in" });
  });
});
