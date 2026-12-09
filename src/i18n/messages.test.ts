import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import ptBR from "../../messages/pt-BR.json";

type Tree = { [key: string]: string | Tree };

function leaves(tree: Tree, prefix = ""): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string"
      ? [[`${prefix}${key}`, value] as [string, string]]
      : leaves(value, `${prefix}${key}.`),
  );
}

describe("messages", () => {
  const pt = leaves(ptBR as Tree);
  const english = leaves(en as Tree);

  it("has the same keys in pt-BR and English", () => {
    expect(english.map(([key]) => key).sort()).toEqual(
      pt.map(([key]) => key).sort(),
    );
  });

  it("has no empty text", () => {
    for (const [key, value] of [...pt, ...english]) {
      expect(value.trim(), key).not.toBe("");
    }
  });
});
