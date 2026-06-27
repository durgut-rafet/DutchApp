import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { CheckSquare, PenLine, Link2, AlignLeft, ArrowLeft } from "lucide-react";

const testTypes = [
  {
    key: "multiple-choice",
    icon: CheckSquare,
    title: "Multiple Choice",
    description: "See a Dutch word and pick the correct translation from 4 options.",
    badge: "Easy",
    badgeColor: "bg-green-100 text-green-700",
  },
  {
    key: "writing",
    icon: PenLine,
    title: "Writing Test",
    description: "See the translation and type the Dutch word.",
    badge: "Medium",
    badgeColor: "bg-yellow-100 text-yellow-700",
  },
  {
    key: "matching",
    icon: Link2,
    title: "Matching Game",
    description: "Connect Dutch words to their translations by clicking pairs.",
    badge: "Easy",
    badgeColor: "bg-green-100 text-green-700",
  },
  {
    key: "fill-blank",
    icon: AlignLeft,
    title: "Fill in the Blank",
    description: "Complete the example sentence with the missing Dutch word.",
    badge: "Hard",
    badgeColor: "bg-red-100 text-red-700",
  },
];

interface Props {
  searchParams: Promise<{ category?: string }>;
}

export default async function TestsPage({ searchParams }: Props) {
  const { category } = await searchParams;

  if (category) {
    const cat = await prisma.category.findUnique({
      where: { slug: category },
      include: { words: { select: { id: true } } },
    });
    if (!cat) {
      return (
        <div className="space-y-4">
          <Link href="/tests" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" /> Tests
          </Link>
          <p className="text-muted-foreground">Category not found.</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/tests" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" /> Tests
          </Link>
          <span className="text-sm text-muted-foreground">·</span>
          <span className="text-sm font-medium">{cat.nameEn}</span>
          <span className="text-xs text-muted-foreground">({cat.words.length} words)</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold">Choose a Test</h1>
          <p className="text-muted-foreground">Practising: <strong>{cat.nameEn}</strong></p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {testTypes.map(({ key, icon: Icon, title, description, badge, badgeColor }) => (
            <Link key={key} href={`/tests/${key}?category=${category}`}>
              <Card className="hover:shadow-md hover:border-primary transition-all cursor-pointer h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Icon className="h-6 w-6 text-primary" />
                    <Badge variant="secondary" className={badgeColor}>{badge}</Badge>
                  </div>
                  <CardTitle className="text-lg">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // No category selected — show category picker
  const categories = await prisma.category.findMany({
    include: { words: { select: { id: true } } },
    orderBy: { nameEn: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tests</h1>
        <p className="text-muted-foreground">Choose a category to practise</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link key={cat.id} href={`/tests?category=${cat.slug}`}>
            <Card className="hover:shadow-md hover:border-primary transition-all cursor-pointer h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{cat.nameEn}</CardTitle>
                  <span className="text-xs text-muted-foreground">{cat.words.length} words</span>
                </div>
                <CardDescription>{cat.nameNl}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
