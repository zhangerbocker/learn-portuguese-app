import { describe, expect, it } from "vitest";
import { checkAnswer, diffSentences, sameButAccents, stripAccents } from "./answer";

describe("stripAccents", () => {
  it("removes accents and cedillas", () => {
    expect(stripAccents("Não, você começa às três")).toBe("Nao, voce comeca as tres");
  });
});

describe("sameButAccents", () => {
  it("compares ignoring accents, case and punctuation", () => {
    expect(sameButAccents("cafe", "café")).toBe(true);
    expect(sameButAccents("Ola!", "olá")).toBe(true);
    expect(sameButAccents("uma pão", "um pão")).toBe(false);
  });
});

describe("checkAnswer", () => {
  it("accepts the exact Portuguese, ignoring case, punctuation and extra spaces", () => {
    expect(checkAnswer("eu  estou bem", "Eu estou bem.").correct).toBe(true);
  });

  it("accepts alternatives such as the noun without its article", () => {
    expect(checkAnswer("casa", "a casa", ["casa"]).correct).toBe(true);
    expect(checkAnswer("o casa", "a casa", ["casa"]).correct).toBe(false);
  });

  it("flags an answer that is right apart from accents, without counting it correct", () => {
    const result = checkAnswer("nao sei", "Não sei.");
    expect(result).toMatchObject({ correct: false, accentsOnly: true });
  });

  it("treats precomposed and decomposed accents as the same", () => {
    expect(checkAnswer("café", "café").correct).toBe(true);
  });

  it("rejects an empty answer", () => {
    expect(checkAnswer("", "a casa", ["casa"])).toMatchObject({ correct: false, accentsOnly: false });
  });

  it("marks missing and extra letters against the expected answer", () => {
    expect(checkAnswer("falo", "falou").diff.map((d) => [d.text, d.status])).toEqual([
      ["f", "same"],
      ["a", "same"],
      ["l", "same"],
      ["o", "same"],
      ["u", "missing"],
    ]);
  });
});

describe("diffSentences", () => {
  const render = (wrong: string, right: string) =>
    diffSentences(wrong, right)
      .map((d) => (d.status === "same" ? d.text : d.status === "missing" ? `+${d.text}` : `-${d.text}`))
      .join("");

  it("diffs word by word, keeping the spaces so the sentence reads normally", () => {
    expect(render("Eu estou de Boston.", "Eu sou de Boston.")).toBe("Eu -estou +sou de Boston.");
  });

  it("shows the corrected form of words that differ only in case or punctuation", () => {
    expect(render("eu sou de boston", "Eu sou de Boston.")).toBe("Eu sou de Boston.");
  });

  it("marks words that only needed an accent, in their corrected spelling", () => {
    expect(diffSentences("Ola! Um cafe, por favor", "Olá! Um café, por favor")).toEqual([
      { text: "Olá! ", status: "accent" },
      { text: "Um ", status: "same" },
      { text: "café, ", status: "accent" },
      { text: "por favor", status: "same" },
    ]);
  });

  it("merges neighboring words with the same status", () => {
    expect(diffSentences("um orange juice", "um suco de laranja")).toEqual([
      { text: "um ", status: "same" },
      { text: "orange juice ", status: "extra" },
      { text: "suco de laranja", status: "missing" },
    ]);
  });

  it("marks typed English as removed and the Portuguese as added", () => {
    expect(render("Minha mother é legal", "Minha mãe é legal")).toBe("Minha -mother +mãe é legal");
  });
});

describe("checkAnswer leniency", () => {
  it("lets a sentence's leading article be left out, as on word cards", () => {
    expect(checkAnswer("futebol é legal", "O futebol é legal.")).toMatchObject({ correct: true, exact: false });
    expect(checkAnswer("o futebol é legal", "O futebol é legal.")).toMatchObject({ correct: true, exact: true });
    expect(checkAnswer("casas são grandes", "As casas são grandes.").correct).toBe(true);
  });

  it("doesn't accept a wrong or added article, or drop one that isn't an article", () => {
    expect(checkAnswer("a futebol é legal", "O futebol é legal.").correct).toBe(false);
    expect(checkAnswer("o casa", "a casa", ["casa"]).correct).toBe(false);
    expect(checkAnswer("gente vai à praia", "A gente vai à praia.").correct).toBe(false);
    expect(checkAnswer("que você quer", "O que você quer?").correct).toBe(false);
  });

  it("only drops the article at the start", () => {
    expect(checkAnswer("eu vi filme", "Eu vi o filme.").correct).toBe(false);
  });

  it("accepts the same form of a synonym", () => {
    expect(checkAnswer("Vamos assistir um filme hoje?", "Vamos ver um filme hoje?")).toMatchObject({ correct: true, exact: false });
    expect(checkAnswer("Ontem eu assisti um filme", "Ontem eu vi um filme.").correct).toBe(true);
    expect(checkAnswer("Ela terminou o trabalho", "Ela acabou o trabalho.").correct).toBe(true);
    expect(checkAnswer("as praias são lindas", "As praias são bonitas.").correct).toBe(true);
    expect(checkAnswer("Eu apenas quero água", "Eu só quero água.").correct).toBe(true);
  });

  it("needs the synonym in the same tense and person", () => {
    expect(checkAnswer("Ontem eu assistiu um filme", "Ontem eu vi um filme.").correct).toBe(false);
    expect(checkAnswer("as praias são linda", "As praias são bonitas.").correct).toBe(false);
  });

  it("combines synonyms, a dropped article and missing accents", () => {
    expect(checkAnswer("menino coloca o livro na mesa", "O garoto põe o livro na mesa.").correct).toBe(true);
    expect(checkAnswer("voces vao assistir o jogo", "Vocês vão ver o jogo.")).toMatchObject({ correct: false, accentsOnly: true });
  });
});
