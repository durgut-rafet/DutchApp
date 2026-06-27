import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StreakBadge } from "@/components/progress/StreakBadge";
import Link from "next/link";
import { Layers, GraduationCap } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [allProgress, streak, recentSessions, totalWords] = await Promise.all([
    prisma.wordProgress.findMany({ where: { userId } }),
    prisma.streak.findUnique({ where: { userId } }),
    prisma.learningSession.findMany({
      where: { userId, finishedAt: { not: null } },
      orderBy: { startedAt: "desc" },
      take: 5,
    }),
    prisma.word.count(),
  ]);

  const masteredWords = allProgress.filter((p) => p.masteryStatus === "mastered").length;
  const learningWords = allProgress.filter((p) => p.masteryStatus === "learning").length;

  const sessionTypeLabels: Record<string, string> = {
    flashcard: "Flashcards",
    multiple_choice: "Multiple Choice",
    writing: "Writing",
    matching: "Matching",
    fill_blank: "Fill in Blank",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back{session?.user.name ? `, ${session.user.name}` : ""}! 👋
        </h1>
        <p className="text-muted-foreground">Keep up the great work on your Dutch journey.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-green-600">{masteredWords}</p>
            <p className="text-sm text-muted-foreground">Words Mastered</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-yellow-600">{learningWords}</p>
            <p className="text-sm text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold">{totalWords}</p>
            <p className="text-sm text-muted-foreground">Total Words</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex justify-center">
            <StreakBadge
              currentStreak={streak?.currentStreak ?? 0}
              longestStreak={streak?.longestStreak ?? 0}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" /> Flashcards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Review words with flip cards</p>
            <Link href="/flashcards" className={buttonVariants({ className: "w-full justify-center" })}>Start Flashcards</Link>
          </CardContent>
        </Card>
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary" /> Tests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Test your knowledge</p>
            <Link href="/tests" className={buttonVariants({ variant: "outline", className: "w-full justify-center" })}>Take a Test</Link>
          </CardContent>
        </Card>
      </div>

      {recentSessions.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentSessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{sessionTypeLabels[s.type] ?? s.type}</Badge>
                    <span className="text-muted-foreground">
                      {s.correctItems}/{s.totalItems} correct
                    </span>
                  </div>
                  {s.score !== null && (
                    <span className={`font-medium ${s.score >= 70 ? "text-green-600" : "text-muted-foreground"}`}>
                      {s.score}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
