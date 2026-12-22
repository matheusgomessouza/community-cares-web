import { describe, it, expect } from "vitest";

import { LEGAL_DOCUMENTS, readLegalText, type LegalDocumentName } from "./legalTexts";

const sections = (text: string) => text.split("\n").filter((line) => line.startsWith("## "));
const version = (text: string) => text.match(/^\*\*(?:Versão|Version):\*\* (\S+)$/m)?.[1];

describe("readLegalText", () => {
  it("reads each document in both languages", () => {
    expect(readLegalText("pt-BR", "privacy")).toMatch(/^# Política de Privacidade do Community Cares\n/);
    expect(readLegalText("en", "privacy")).toMatch(/^# Community Cares Privacy Policy\n/);
    expect(readLegalText("pt-BR", "terms")).toMatch(/^# Termos de Uso do Community Cares\n/);
    expect(readLegalText("en", "terms")).toMatch(/^# Community Cares Terms of Use\n/);
  });

  it("falls back to Portuguese for a locale it does not know", () => {
    expect(readLegalText("../../etc", "privacy")).toBe(readLegalText("pt-BR", "privacy"));
  });

  it("refuses a document it does not know", () => {
    expect(() => readLegalText("pt-BR", "../README" as LegalDocumentName)).toThrow(
      "Unknown legal document",
    );
  });
});

describe.each(LEGAL_DOCUMENTS)("the %s copy of the SOT text", (document) => {
  const pt = readLegalText("pt-BR", document);
  const en = readLegalText("en", document);

  it("has no SOT note and no link to a Markdown file", () => {
    for (const text of [pt, en]) {
      expect(text).not.toMatch(/SOT/);
      expect(text).not.toMatch(/\]\([^)]*\.md\)/);
    }
  });

  it("has the same version and the same number of sections in both languages", () => {
    expect(version(pt)).toBe("2026-12-22");
    expect(version(en)).toBe(version(pt));
    expect(sections(en)).toHaveLength(sections(pt).length);
  });

  it("names the controller and the contact e-mail", () => {
    for (const text of [pt, en]) {
      expect(text).toContain("MATHEUS GOMES DE SOUZA CONSULTORIA EM TECNOLOGIA DA INFORMACAO LTDA");
      expect(text).toContain("58.568.503/0001-48");
      expect(text).toContain("matheuscoworking@outlook.com");
    }
  });
});
