import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LegalDocument } from "@/components/Legal/LegalDocument";
import { readLegalText } from "@/components/Legal/legalTexts";

type Props = { params: { locale: string } };

// The text is read from content/legal at build time, so the page never reads
// a file at request time.
export const dynamic = "force-static";

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Legal" });
  return {
    title: t("privacy.metaTitle"),
    description: t("privacy.metaDescription"),
  };
}

export default function PrivacyPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  return <LegalDocument markdown={readLegalText(locale, "privacy")} />;
}
