import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { FlashCardSession } from "@/components/flashcard/FlashCardSession";
import Link from "next/link";

interface Props {
  searchParams: Promise<{ category?: string; level?: string }>;
}

export default async function FlashcardSessionPage({ searchParams }: Props) {
  const sp = await searchParams;
  if (!sp.category || !sp.level) notFound();

  const category = await prisma.category.findUnique({ where: { slug: sp.category } });
  if (!category) notFound();

  const words = await prisma.word.findMany({
    where: { categoryId: category.id, level: sp.level },
    orderBy: { dutch: "asc" },
  });

  if (words.length === 0) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/flashcards" className="text-sm text-muted-foreground hover:text-foreground">← Flashcards</Link>
        <span className="text-sm text-muted-foreground">
          {category.nameEn} · {sp.level}
        </span>
      </div>
      <FlashCardSession words={words} categoryId={category.id} level={sp.level} />
    </div>
  );
}
