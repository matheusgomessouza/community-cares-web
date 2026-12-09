import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SignInPage } from "@/components/SignIn/SignInPage";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "SignIn" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function SignIn({ params: { locale } }: Props) {
  setRequestLocale(locale);
  return <SignInPage />;
}
