import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import fs from "fs";
import path from "path";

import { Logo } from "./Logo";
import { LOGO_MARK_PATHS } from "./logo-mark-paths";

// The art of the 240 box spans x 64.55 to 175.41, centered at x 120, y 117.77
// (measured with getBBox in Chromium; jsdom has no layout).
const ART_WIDTH = 110.86;

describe("Logo", () => {
  it("draws the C13 mark: white art, brand-500 grains and leaf", () => {
    const { container } = render(<Logo />);
    const paths = container.querySelectorAll("svg path");

    expect(paths).toHaveLength(LOGO_MARK_PATHS.length);
    LOGO_MARK_PATHS.forEach(({ tone, d }, i) => {
      expect(paths[i].getAttribute("d")).toBe(d);
      expect(paths[i].getAttribute("class")).toBe(tone === "art" ? "fill-white" : "fill-brand-500");
    });
    expect(LOGO_MARK_PATHS.filter((p) => p.tone === "detail")).toHaveLength(4);
  });

  it("makes the art 60 % of the tile, centered", () => {
    const { container } = render(<Logo />);
    const [x, y, width, height] = container
      .querySelector("svg")!
      .getAttribute("viewBox")!
      .split(" ")
      .map(Number);

    expect(width).toBe(height);
    expect(ART_WIDTH / width).toBeCloseTo(0.6, 2);
    expect(x + width / 2).toBeCloseTo(120, 0);
    expect(y + height / 2).toBeCloseTo(117.77, 0);
  });

  it("hides the mark from screen readers and keeps the name", () => {
    const { container } = render(<Logo />);

    expect(container.querySelector("svg")!.closest("[aria-hidden='true']")).not.toBeNull();
    expect(screen.getByText("Community Cares")).toBeInTheDocument();
  });
});

// A browser ignores a broken icon file without an error, so only a test shows it.
describe("app icons", () => {
  const app = path.join(process.cwd(), "src/app");

  function pngSize(png: Buffer) {
    expect(png.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  }

  it("keeps a 16, 32 and 48 px PNG in favicon.ico", () => {
    const ico = fs.readFileSync(path.join(app, "favicon.ico"));
    expect(ico.readUInt16LE(2)).toBe(1);
    const count = ico.readUInt16LE(4);

    const sizes = Array.from({ length: count }, (_, i) => {
      const entry = 6 + 16 * i;
      const size = ico.readUInt32LE(entry + 8);
      const offset = ico.readUInt32LE(entry + 12);
      const [width, height] = pngSize(ico.subarray(offset, offset + size));
      expect([ico[entry], ico[entry + 1]]).toEqual([width, height]);
      return width;
    });

    expect(sizes).toEqual([16, 32, 48]);
  });

  it("has a 180 px iPhone icon", () => {
    expect(pngSize(fs.readFileSync(path.join(app, "apple-icon.png")))).toEqual([180, 180]);
  });
});
