import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SpeakButton } from "@/components/words/SpeakButton";
import { MasteryBadge } from "@/components/words/MasteryBadge";
import Link from "next/link";
import type { MasteryStatus } from "@/types";

export default async function WordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  const [word, progress] = await Promise.all([
    prisma.word.findUnique({ where: { id }, include: { category: true } }),
    session ? prisma.wordProgress.findUnique({
      where: { userId_wordId: { userId: session!.user.id, wordId: id } },
    }) : null,
  ]);

  if (!word) notFound();

  const fullDutch = word.article ? `${word.article} ${word.dutch}` : word.dutch;
  const accuracy = progress && (progress.correctCount + progress.incorrectCount) > 0
    ? Math.round((progress.correctCount / (progress.correctCount + progress.incorrectCount)) * 100)
    : null;

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/words" className="text-sm text-muted-foreground hover:text-foreground">← Back to words</Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              {word.article && (
                <span className="text-sm font-medium text-blue-600">{word.article} </span>
              )}
              <CardTitle className="text-4xl inline">{word.dutch}</CardTitle>
            </div>
            <SpeakButton text={fullDutch} />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary">{word.level}</Badge>
            <Badge variant="outline">{word.partOfSpeech}</Badge>
            <Badge variant="outline">{word.category.nameEn}</Badge>
            {progress && <MasteryBadge status={progress.masteryStatus as MasteryStatus} />}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">English</p>
              <p className="text-lg font-medium">{word.english}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Turkish</p>
              <p className="text-lg font-medium">{word.turkish}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Example sentence</p>
            <p className="text-base italic text-foreground">{word.exampleSentence}</p>
            <SpeakButton text={word.exampleSentence} />
          </div>
        </CardContent>
      </Card>

      {progress && (
        <Card>
          <CardHeader><CardTitle className="text-base">Your Progress</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-green-600">{progress.correctCount}</p>
                <p className="text-xs text-muted-foreground">Correct</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-500">{progress.incorrectCount}</p>
                <p className="text-xs text-muted-foreground">Incorrect</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{accuracy !== null ? `${accuracy}%` : "—"}</p>
                <p className="text-xs text-muted-foreground">Accuracy</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
