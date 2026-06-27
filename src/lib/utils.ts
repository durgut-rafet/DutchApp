import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const ARTICLES = ["de", "het", "een"];

export function normalizeDutch(value: string): string {
  const lower = value.toLowerCase().trim();
  for (const article of ARTICLES) {
    if (lower.startsWith(article + " ")) {
      return lower.slice(article.length + 1).trim();
    }
  }
  return lower;
}

export function letterDiff(
  expected: string,
  actual: string
): { char: string; status: "correct" | "wrong" | "missing" }[] {
  const norm = normalizeDutch(expected);
  const actualNorm = normalizeDutch(actual);
  return norm.split("").map((char, i) => {
    if (i >= actualNorm.length) return { char, status: "missing" };
    return { char, status: actualNorm[i] === char ? "correct" : "wrong" };
  });
}
