import type { Word } from "@/generated/prisma/client";

export function generateDistractors(
  target: Word,
  pool: Word[],
  count = 3
): Word[] {
  const sameCategory = pool.filter(
    (w) => w.id !== target.id && w.categoryId === target.categoryId
  );
  const sameLevel = pool.filter(
    (w) => w.id !== target.id && w.level === target.level && w.categoryId !== target.categoryId
  );
  const other = pool.filter(
    (w) => w.id !== target.id && w.categoryId !== target.categoryId && w.level !== target.level
  );

  const candidates = [...sameCategory, ...sameLevel, ...other];
  const shuffled = candidates.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function blankSentence(word: Word): {
  before: string;
  blank: string;
  after: string;
} {
  const sentence = word.exampleSentence;
  const fullForm = word.article ? `${word.article} ${word.dutch}` : word.dutch;
  const index = sentence.toLowerCase().indexOf(word.dutch.toLowerCase());
  if (index === -1) {
    return { before: sentence, blank: word.dutch, after: "" };
  }
  return {
    before: sentence.slice(0, index),
    blank: word.dutch,
    after: sentence.slice(index + word.dutch.length),
  };
}

export function generateMatchingPairs(words: Word[]): {
  dutch: { id: string; text: string }[];
  translations: { id: string; text: string }[];
} {
  const dutch = words.map((w) => ({
    id: w.id,
    text: w.article ? `${w.article} ${w.dutch}` : w.dutch,
  }));

  const translations = words
    .map((w) => ({ id: w.id, text: `${w.english} / ${w.turkish}` }))
    .sort(() => Math.random() - 0.5);

  return { dutch, translations };
}
