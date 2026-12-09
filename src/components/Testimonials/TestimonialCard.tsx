import { useLocale } from "next-intl";
import { Quote } from "lucide-react";

import type { Testimonial } from "./types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

// The dates are calendar days without a time. Formatting them in UTC keeps the
// server render and the browser render on the same day in every time zone.
function formatDay(day: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const locale = useLocale();

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-6">
      <Quote aria-hidden="true" size={22} strokeWidth={2} className="text-brand-400" />
      <p className="font-sans text-body text-fg">{testimonial.message}</p>
      <div className="flex items-center gap-2.5 border-t border-line pt-4">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-brand-tint font-sans text-[13px] font-bold leading-4 text-action"
        >
          {initials(testimonial.name)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="font-sans text-small font-bold text-fg">{testimonial.name}</p>
          <p className="font-sans text-caption text-fg-secondary">{testimonial.role}</p>
        </div>
        <time dateTime={testimonial.date} className="shrink-0 font-sans text-caption text-fg-secondary">
          {formatDay(testimonial.date, locale)}
        </time>
      </div>
    </article>
  );
}
