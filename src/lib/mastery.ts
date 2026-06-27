export type MasteryStatus = "new" | "learning" | "reviewing" | "mastered";

export function calculateMastery(
  correctCount: number,
  incorrectCount: number
): MasteryStatus {
  const total = correctCount + incorrectCount;
  if (total === 0) return "new";
  const accuracy = correctCount / total;
  if (correctCount >= 5 && accuracy >= 0.8) return "mastered";
  if (correctCount >= 3) return "reviewing";
  return "learning";
}
