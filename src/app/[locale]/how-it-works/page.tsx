import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { HowItWorksPage } from "@/components/HowItWorks/HowItWorksPage";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "HowItWorks" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function HowItWorks({ params: { locale } }: Props) {
  setRequestLocale(locale);
  return <HowItWorksPage />;
}
