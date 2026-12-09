"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { buttonClasses } from "@/components/Site/buttonClasses";
import { hintClasses, inputClasses, labelClasses } from "@/components/Site/fieldClasses";
import { TestimonialCard } from "./TestimonialCard";
import type { StoryFormData, Testimonial } from "./types";

const MESSAGE_MAX_LENGTH = 280;

const initialTestimonials: Testimonial[] = [
  {
    id: "1",
    name: "Lorem Ipsum",
    role: "Community Organizer",
    message:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    date: "2023-10-15",
  },
  {
    id: "2",
    name: "Dolor Sit",
    role: "Volunteer",
    message:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    date: "2023-11-20",
  },
  {
    id: "3",
    name: "Amet Consectetur",
    role: "Local Business Owner",
    message:
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    date: "2023-12-05",
  },
  {
    id: "4",
    name: "Adipiscing Elit",
    role: "Resident",
    message:
      "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    date: "2024-01-12",
  },
];

const emptyForm: StoryFormData = { name: "", role: "", message: "" };

export function TestimonialsPage() {
  const t = useTranslations("Testimonials");
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);
  const [formData, setFormData] = useState<StoryFormData>(emptyForm);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // The form has no API yet: a new testimonial lives only in this page state.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = formData.name.trim();
    const role = formData.role.trim();
    const message = formData.message.trim();
    if (!name || !role || !message) return;
    setTestimonials((prev) => [
      {
        id: (prev.length + 1).toString(),
        name,
        role,
        message,
        date: new Date().toISOString().split("T")[0]!,
      },
      ...prev,
    ]);
    setFormData(emptyForm);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 pb-8 pt-7 md:px-10 lg:gap-8 lg:px-20 lg:pb-16 lg:pt-14">
      <div className="flex flex-col gap-3">
        <h1 className="font-brand text-display text-neutral-900 md:text-display-md lg:text-display-lg">
          {t("title")}
        </h1>
        <p className="max-w-[640px] font-sans text-body text-neutral-800 lg:text-[20px] lg:leading-[30px]">
          {t("lead")}
        </p>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-12">
        <section aria-labelledby="testimonials-list-title" className="min-w-0 flex-1">
          <h2 id="testimonials-list-title" className="sr-only">
            {t("listTitle")}
          </h2>
          <ol aria-live="polite" className="flex flex-col gap-4">
            {testimonials.map((testimonial) => (
              <li key={testimonial.id}>
                <TestimonialCard testimonial={testimonial} />
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="testimonial-form-title"
          className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-6 lg:w-[420px] lg:shrink-0"
        >
          <div className="flex flex-col gap-1.5">
            <h2 id="testimonial-form-title" className="font-sans text-h4 font-bold text-fg">
              {t("form.title")}
            </h2>
            <p className="font-sans text-small text-fg-secondary">{t("form.body")}</p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="testimonial-name" className={labelClasses}>
                {t("form.name.label")}
              </label>
              <input
                id="testimonial-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={t("form.name.placeholder")}
                className={`${inputClasses} h-12`}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="testimonial-role" className={labelClasses}>
                {t("form.role.label")}
              </label>
              <input
                id="testimonial-role"
                name="role"
                type="text"
                required
                value={formData.role}
                onChange={handleChange}
                placeholder={t("form.role.placeholder")}
                className={`${inputClasses} h-12`}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="testimonial-message" className={labelClasses}>
                {t("form.message.label")}
              </label>
              <textarea
                id="testimonial-message"
                name="message"
                required
                maxLength={MESSAGE_MAX_LENGTH}
                aria-describedby="testimonial-message-hint"
                value={formData.message}
                onChange={handleChange}
                placeholder={t("form.message.placeholder")}
                className={`${inputClasses} h-[120px] resize-y py-3`}
              />
              <p id="testimonial-message-hint" className={hintClasses}>
                {t("form.message.hint")}
              </p>
            </div>
            <button type="submit" className={buttonClasses("primary", "md", "w-full")}>
              {t("form.submit")}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
