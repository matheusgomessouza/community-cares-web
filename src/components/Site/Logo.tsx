import { LOGO_MARK_PATHS } from "./logo-mark-paths";

// The art fills 60 % of the tile, as in the app icon. At the 46 % of the C13
// in-app logo, the grains get lost in a 28 to 36 px tile. The view box is a
// square of the 240 box, centered on the art.
const MARK_VIEW_BOX = "27.6 25.39 184.76 184.76";

// Below 360 px the mobile header has no room for the wordmark next to the
// language switcher and the menu button, so the small logo shows the mark only.
const sizes = {
  sm: { gap: "gap-2", mark: "h-7 w-7 rounded-[8px]", word: "text-base max-[359px]:sr-only" },
  md: { gap: "gap-2.5", mark: "h-8 w-8 rounded-[9px]", word: "text-[20px]" },
  lg: { gap: "gap-2.5", mark: "h-9 w-9 rounded-[10px]", word: "text-[24px]" },
} as const;

export function Logo({
  size = "md",
  inverse = false,
}: {
  size?: keyof typeof sizes;
  inverse?: boolean;
}) {
  const s = sizes[size];
  return (
    <span className={`flex items-center ${s.gap}`}>
      <span className={`shrink-0 bg-brand-500 ${s.mark}`} aria-hidden="true">
        {/* The grains and the leaf are brand-500, as in the C13 app icon: on
            the tile they read as holes in the white art. */}
        <svg viewBox={MARK_VIEW_BOX} className="h-full w-full" focusable="false">
          {LOGO_MARK_PATHS.map(({ tone, d }) => (
            <path key={d} d={d} className={tone === "art" ? "fill-white" : "fill-brand-500"} />
          ))}
        </svg>
      </span>
      <span
        className={`whitespace-nowrap font-brand leading-none ${s.word} ${inverse ? "text-fg-on-inverse" : "text-neutral-900"}`}
      >
        Community Cares
      </span>
    </span>
  );
}
