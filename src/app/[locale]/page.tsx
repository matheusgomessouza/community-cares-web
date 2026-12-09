import { setRequestLocale } from "next-intl/server";

import { LandingPage } from "@/components/Landing/LandingPage";

export default function Home({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  return <LandingPage />;
}
