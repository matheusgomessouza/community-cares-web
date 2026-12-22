import { readFileSync } from "node:fs";
import path from "node:path";

import { routing, type Locale } from "@/i18n/routing";

export const LEGAL_DOCUMENTS = ["privacy", "terms"] as const;
export type LegalDocumentName = (typeof LEGAL_DOCUMENTS)[number];

// The files are copies of the SOT texts (content/legal/README.md). The path
// takes only a known locale and a known document, so a route parameter can
// never point the read at another file.
export function readLegalText(locale: string, document: LegalDocumentName): string {
  const safeLocale: Locale = routing.locales.includes(locale as Locale)
    ? (locale as Locale)
    : routing.defaultLocale;
  if (!LEGAL_DOCUMENTS.includes(document)) {
    throw new Error(`Unknown legal document: ${document}`);
  }
  return readFileSync(
    path.join(process.cwd(), "content", "legal", safeLocale, `${document}.md`),
    "utf8",
  );
}
