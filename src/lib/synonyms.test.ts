import { describe, expect, it } from "vitest";
import { SYNONYM_GROUPS, synonymous } from "./synonyms";
import { WORDS } from "./words";

describe("synonyms", () => {
  it("lists only words in the word list", () => {
    const known = new Set(WORDS.map((w) => w.pt));
    for (const group of SYNONYM_GROUPS) for (const word of group) expect(known, word).toContain(word);
  });

  it("matches verb forms by tense and person", () => {
    expect(synonymous("vi", "assisti")).toBe(true);
    expect(synonymous("vê", "assiste")).toBe(true);
    expect(synonymous("ver", "assistir")).toBe(true);
    expect(synonymous("vendo", "assistindo")).toBe(true);
    expect(synonymous("vi", "assistiu")).toBe(false);
    expect(synonymous("põe", "coloca")).toBe(true);
  });

  it("matches other words by ending", () => {
    expect(synonymous("bonitas", "lindas")).toBe(true);
    expect(synonymous("bonito", "linda")).toBe(false);
    expect(synonymous("só", "apenas")).toBe(true);
  });

  it("ignores accents only when asked", () => {
    expect(synonymous("ve", "assiste")).toBe(false);
    expect(synonymous("ve", "assiste", true)).toBe(true);
  });

  it("doesn't match unrelated words", () => {
    expect(synonymous("casa", "carro")).toBe(false);
    expect(synonymous("vi", "comi")).toBe(false);
  });
});
