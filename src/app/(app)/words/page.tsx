import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WordCard } from "@/components/words/WordCard";
import { WordFilter } from "@/components/words/WordFilter";
import { Suspense } from "react";
import type { MasteryStatus } from "@/types";

interface Props {
  searchParams: Promise<{ category?: string; level?: string; q?: string }>;
}

export default async function WordsPage({ searchParams }: Props) {
  const session = await auth();
  const sp = await searchParams;

  const where: Record<string, unknown> = {};
  if (sp.category) where.category = { slug: sp.category };
  if (sp.level) where.level = sp.level;
  if (sp.q) {
    where.OR = [
      { dutch: { contains: sp.q, mode: "insensitive" } },
      { english: { contains: sp.q, mode: "insensitive" } },
      { turkish: { contains: sp.q, mode: "insensitive" } },
    ];
  }

  const [words, categories, progressRecords] = await Promise.all([
    prisma.word.findMany({
      where,
      include: { category: true, wordProgress: false },
      orderBy: [{ level: "asc" }, { dutch: "asc" }],
      take: 100,
    }),
    prisma.category.findMany({ orderBy: { nameEn: "asc" } }),
    session ? prisma.wordProgress.findMany({ where: { userId: session.user.id } }) : [],
  ]);

  const progressMap = new Map(progressRecords.map((p) => [p.wordId, p.masteryStatus as MasteryStatus]));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Words</h1>
      <Suspense>
        <WordFilter categories={categories} />
      </Suspense>
      <p className="text-sm text-muted-foreground">{words.length} words</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {words.map((word) => (
          <WordCard
            key={word.id}
            word={word as unknown as Parameters<typeof WordCard>[0]["word"]}
            masteryStatus={progressMap.get(word.id)}
          />
        ))}
        {words.length === 0 && (
          <p className="col-span-full text-center text-muted-foreground py-12">No words found</p>
        )}
      </div>
    </div>
  );
}
