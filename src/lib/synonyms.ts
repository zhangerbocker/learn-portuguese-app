import rawSynonyms from "../../data/synonyms.json";
import { TENSES, VERBS } from "./verbs";
import { WORDS } from "./words";

/** Synonym groups by dictionary form (data/synonyms.json). */
export const SYNONYM_GROUPS: readonly (readonly string[])[] = rawSynonyms.groups;

const key = (word: string) => word.normalize("NFC").toLowerCase();
const looseKey = (word: string) => key(word).normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");

/**
 * Each form of a word with the grammatical "slot" it fills, so a synonym's form can be matched
 * to the same slot: verbs by tense and person from their tables, other words by how the form's
 * ending differs from the dictionary form (bonito → bonitas and lindo → lindas are both "o>as").
 */
function slotsOf(word: string): [form: string, slot: string][] {
  const verb = VERBS.find((v) => v.infinitive === word);
  if (verb) {
    const p = verb.participle;
    const participles: [string, string][] = /o$/.test(p)
      ? [[p, "pp"], [`${p.slice(0, -1)}a`, "ppf"], [`${p}s`, "pps"], [`${p.slice(0, -1)}as`, "ppfs"]]
      : [[p, "pp"]];
    return [
      [verb.infinitive, "inf"],
      ...TENSES.flatMap((t) => verb.tenses[t].map((f, i): [string, string] => [f, `${t}:${i}`])),
      [verb.gerund, "ger"],
      ...participles,
    ];
  }
  const entry = WORDS.find((w) => w.pt === word);
  const forms = [word, ...(entry?.forms ?? [])];
  return forms.map((form) => {
    let k = 0;
    while (k < form.length && k < word.length && form[k] === word[k]) k++;
    return [form, `${word.slice(k)}>${form.slice(k)}`];
  });
}

/** form → the (group, slot) pairs it can fill, exact and with accents ignored. */
function buildIndex(normalize: (w: string) => string): Map<string, Set<string>> {
  const index = new Map<string, Set<string>>();
  SYNONYM_GROUPS.forEach((group, g) => {
    for (const word of group)
      for (const [form, slot] of slotsOf(word)) {
        const k = normalize(form);
        if (!index.has(k)) index.set(k, new Set());
        index.get(k)!.add(`${g}|${slot}`);
      }
  });
  return index;
}
const EXACT = buildIndex(key);
const LOOSE = buildIndex(looseKey);

/**
 * Whether two single words are the same form of synonyms (vi / assisti, lindas / bonitas).
 * With `ignoreAccents`, accents don't matter (assisti / vi, voce-style typing).
 */
export function synonymous(a: string, b: string, ignoreAccents = false): boolean {
  const [index, normalize] = ignoreAccents ? [LOOSE, looseKey] : [EXACT, key];
  const slotsA = index.get(normalize(a));
  const slotsB = index.get(normalize(b));
  if (!slotsA || !slotsB) return false;
  for (const slot of slotsA) if (slotsB.has(slot)) return true;
  return false;
}
