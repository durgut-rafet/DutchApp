import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default async function FlashcardsPage() {
  const categories = await prisma.category.findMany({
    include: {
      words: { select: { level: true } },
    },
    orderBy: { nameEn: "asc" },
  });

  const levels = ["A1", "A2", "B1", "B2", "C1"];

  const tiles: { categorySlug: string; categoryName: string; level: string; count: number }[] = [];
  for (const cat of categories) {
    for (const level of levels) {
      const count = cat.words.filter((w) => w.level === level).length;
      if (count > 0) {
        tiles.push({ categorySlug: cat.slug, categoryName: cat.nameEn, level, count });
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Flashcards</h1>
        <p className="text-muted-foreground">Choose a category and level to study</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tiles.map((tile) => (
          <Link
            key={`${tile.categorySlug}-${tile.level}`}
            href={`/flashcards/session?category=${tile.categorySlug}&level=${tile.level}`}
          >
            <Card className="hover:shadow-md hover:border-primary transition-all cursor-pointer h-full">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{tile.level}</Badge>
                  <span className="text-xs text-muted-foreground">{tile.count} words</span>
                </div>
                <CardTitle className="text-base mt-1">{tile.categoryName}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Start a {tile.level} flashcard session</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
