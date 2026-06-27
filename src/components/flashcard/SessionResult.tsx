"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

interface SessionResultProps {
  correct: number;
  total: number;
  onRetry: () => void;
}

export function SessionResult({ correct, total, onRetry }: SessionResultProps) {
  const t = useTranslations("flashcards");
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className="text-6xl">{accuracy >= 70 ? "🎉" : accuracy >= 40 ? "💪" : "📚"}</div>
      <h2 className="text-2xl font-bold">{t("sessionComplete")}</h2>

      <Card className="w-full max-w-sm">
        <CardContent className="pt-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-green-600">{correct}</p>
              <p className="text-xs text-muted-foreground">{t("correct")}</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-red-500">{total - correct}</p>
              <p className="text-xs text-muted-foreground">{t("incorrect")}</p>
            </div>
            <div>
              <p className="text-3xl font-bold">{accuracy}%</p>
              <p className="text-xs text-muted-foreground">{t("accuracy")}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onRetry}>{t("tryAgain")}</Button>
        <Link href="/flashcards" className={buttonVariants()}>{t("backToFlashcards")}</Link>
      </div>
    </div>
  );
}
