import type { Word, Category, WordProgress } from "@/generated/prisma/client";

export type WordWithCategory = Word & { category: Category };
export type WordWithProgress = Word & {
  category: Category;
  wordProgress: WordProgress[];
};
export type MasteryStatus = "new" | "learning" | "reviewing" | "mastered";

export interface ProgressStats {
  totalWords: number;
  masteredWords: number;
  learningWords: number;
  reviewingWords: number;
  newWords: number;
  currentStreak: number;
  longestStreak: number;
}

export interface CategoryStats {
  id: string;
  slug: string;
  nameEn: string;
  nameNl: string;
  total: number;
  mastered: number;
  learning: number;
  reviewing: number;
}
