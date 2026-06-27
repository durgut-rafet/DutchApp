import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id;

  const [allProgress, streak, categories, recentSessions] = await Promise.all([
    prisma.wordProgress.findMany({ where: { userId } }),
    prisma.streak.findUnique({ where: { userId } }),
    prisma.category.findMany({
      include: {
        words: {
          include: {
            wordProgress: { where: { userId } },
          },
        },
      },
    }),
    prisma.learningSession.findMany({
      where: { userId, finishedAt: { not: null } },
      orderBy: { startedAt: "desc" },
      take: 30,
    }),
  ]);

  const masteredWords = allProgress.filter((p) => p.masteryStatus === "mastered").length;
  const learningWords = allProgress.filter((p) => p.masteryStatus === "learning").length;
  const reviewingWords = allProgress.filter((p) => p.masteryStatus === "reviewing").length;
  const newWords = allProgress.filter((p) => p.masteryStatus === "new").length;

  const categoryStats = categories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    nameEn: cat.nameEn,
    nameNl: cat.nameNl,
    total: cat.words.length,
    mastered: cat.words.filter((w) => w.wordProgress[0]?.masteryStatus === "mastered").length,
    learning: cat.words.filter((w) => w.wordProgress[0]?.masteryStatus === "learning").length,
    reviewing: cat.words.filter((w) => w.wordProgress[0]?.masteryStatus === "reviewing").length,
  }));

  return NextResponse.json({
    totalWords: allProgress.length,
    masteredWords,
    learningWords,
    reviewingWords,
    newWords,
    currentStreak: streak?.currentStreak ?? 0,
    longestStreak: streak?.longestStreak ?? 0,
    categoryStats,
    recentSessions,
  });
}
