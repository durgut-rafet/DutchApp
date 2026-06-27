import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryProgress } from "@/components/progress/CategoryProgress";
import { StreakBadge } from "@/components/progress/StreakBadge";
import { ProgressChart } from "@/components/progress/ProgressChartWrapper";
import type { CategoryStats } from "@/types";

export default async function ProgressPage() {
  const session = await auth();
  const userId = session!.user.id;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [allProgress, streak, categories, recentSessions] = await Promise.all([
    prisma.wordProgress.findMany({ where: { userId } }),
    prisma.streak.findUnique({ where: { userId } }),
    prisma.category.findMany({
      include: {
        words: {
          include: { wordProgress: { where: { userId } } },
        },
      },
      orderBy: { nameEn: "asc" },
    }),
    prisma.learningSession.findMany({
      where: { userId, finishedAt: { not: null, gte: thirtyDaysAgo } },
      orderBy: { startedAt: "asc" },
    }),
  ]);

  const masteredWords = allProgress.filter((p) => p.masteryStatus === "mastered").length;
  const learningWords = allProgress.filter((p) => p.masteryStatus === "learning").length;
  const reviewingWords = allProgress.filter((p) => p.masteryStatus === "reviewing").length;

  const categoryStats: CategoryStats[] = categories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    nameEn: cat.nameEn,
    nameNl: cat.nameNl,
    total: cat.words.length,
    mastered: cat.words.filter((w) => w.wordProgress[0]?.masteryStatus === "mastered").length,
    learning: cat.words.filter((w) => w.wordProgress[0]?.masteryStatus === "learning").length,
    reviewing: cat.words.filter((w) => w.wordProgress[0]?.masteryStatus === "reviewing").length,
  }));

  const chartData = buildChartData(recentSessions);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Progress</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Mastered", value: masteredWords, color: "text-green-600" },
          { label: "Reviewing", value: reviewingWords, color: "text-blue-600" },
          { label: "Learning", value: learningWords, color: "text-yellow-600" },
          { label: "Total seen", value: allProgress.length, color: "text-foreground" },
        ].map(({ label, value, color }) => (
          <Card key={label}>
            <CardContent className="pt-6 text-center">
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Last 30 days</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Streak</CardTitle></CardHeader>
          <CardContent>
            <StreakBadge
              currentStreak={streak?.currentStreak ?? 0}
              longestStreak={streak?.longestStreak ?? 0}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Progress by Category</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          {categoryStats.map((stat) => (
            <CategoryProgress key={stat.id} stat={stat} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function buildChartData(sessions: { startedAt: Date; correctItems: number }[]) {
  const map = new Map<string, { sessions: number; correct: number }>();
  for (const s of sessions) {
    const key = s.startedAt.toISOString().slice(0, 10);
    const existing = map.get(key) ?? { sessions: 0, correct: 0 };
    map.set(key, { sessions: existing.sessions + 1, correct: existing.correct + s.correctItems });
  }
  return Array.from(map.entries()).map(([date, v]) => ({
    date: date.slice(5),
    sessions: v.sessions,
    correct: v.correct,
  }));
}
