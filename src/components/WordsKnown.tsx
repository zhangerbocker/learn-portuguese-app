"use client";

import { wordsKnown } from "@/lib/stats";
import { useProgress } from "./useSettings";

/** "123 words known", updated as you study. */
export function WordsKnown() {
  const known = wordsKnown(useProgress());
  return (
    <p
      title="Words whose last answer, in Cards or daily practice, was “I know it”"
      className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-500"
    >
      <span className="text-red-700 dark:text-red-400">{known.toLocaleString()}</span> {known === 1 ? "word" : "words"} known
    </p>
  );
}
