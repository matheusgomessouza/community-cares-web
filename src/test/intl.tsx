import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";

import en from "../../messages/en.json";
import ptBR from "../../messages/pt-BR.json";

export function renderWithIntl(
  ui: React.ReactElement,
  { locale = "pt-BR" }: { locale?: "pt-BR" | "en" } = {},
) {
  const wrap = (node: React.ReactElement) => (
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "en" ? en : ptBR}
      timeZone="America/Sao_Paulo"
    >
      {node}
    </NextIntlClientProvider>
  );
  const result = render(wrap(ui));
  return {
    ...result,
    rerender: (next: React.ReactElement) => result.rerender(wrap(next)),
  };
}
