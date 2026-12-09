import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { TestimonialsPage } from "@/components/Testimonials/TestimonialsPage";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Testimonials" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function Testimonials({ params: { locale } }: Props) {
  setRequestLocale(locale);
  return <TestimonialsPage />;
}
