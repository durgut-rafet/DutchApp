import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { WritingTest } from "@/components/tests/WritingTest";
import Link from "next/link";

interface Props {
  searchParams: Promise<{ category?: string }>;
}

export default async function WritingTestPage({ searchParams }: Props) {
  const { category } = await searchParams;
  if (!category) notFound();

  const cat = await prisma.category.findUnique({ where: { slug: category } });
  if (!cat) notFound();

  const words = await prisma.word.findMany({
    where: { categoryId: cat.id },
    orderBy: { dutch: "asc" },
  });
  if (words.length === 0) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/tests" className="hover:text-foreground">Tests</Link>
        <span>·</span>
        <Link href={`/tests?category=${category}`} className="hover:text-foreground">{cat.nameEn}</Link>
        <span>·</span>
        <span className="text-foreground font-medium">Writing Test</span>
      </div>
      <WritingTest words={words} categoryId={cat.id} />
    </div>
  );
}
