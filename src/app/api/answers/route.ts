import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateMastery } from "@/lib/mastery";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { sessionId, wordId, correct, typedAnswer } = body;

  const answer = await prisma.answer.create({
    data: { sessionId, wordId, correct, typedAnswer },
  });

  const existing = await prisma.wordProgress.findUnique({
    where: { userId_wordId: { userId: session.user.id, wordId } },
  });

  const correctCount = (existing?.correctCount ?? 0) + (correct ? 1 : 0);
  const incorrectCount = (existing?.incorrectCount ?? 0) + (correct ? 0 : 1);
  const masteryStatus = calculateMastery(correctCount, incorrectCount);

  const wordProgress = await prisma.wordProgress.upsert({
    where: { userId_wordId: { userId: session.user.id, wordId } },
    create: {
      userId: session.user.id,
      wordId,
      correctCount,
      incorrectCount,
      masteryStatus,
      firstSeenAt: new Date(),
      lastSeenAt: new Date(),
    },
    update: {
      correctCount,
      incorrectCount,
      masteryStatus,
      lastSeenAt: new Date(),
    },
  });

  return NextResponse.json({ answer, wordProgress });
}
