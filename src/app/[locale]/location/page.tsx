import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LocationPage } from "@/components/Location/LocationPage";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Location" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function Location({ params: { locale } }: Props) {
  setRequestLocale(locale);
  return <LocationPage />;
}
