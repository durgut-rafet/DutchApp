import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SpeakButton } from "./SpeakButton";
import { MasteryBadge } from "./MasteryBadge";
import type { WordWithProgress } from "@/types";
import type { MasteryStatus } from "@/types";
import Link from "next/link";

const levelColors: Record<string, string> = {
  A1: "bg-green-100 text-green-700",
  A2: "bg-lime-100 text-lime-700",
  B1: "bg-yellow-100 text-yellow-700",
  B2: "bg-orange-100 text-orange-700",
  C1: "bg-red-100 text-red-700",
};

export function WordCard({ word, masteryStatus }: { word: WordWithProgress; masteryStatus?: MasteryStatus }) {
  const fullDutch = word.article ? `${word.article} ${word.dutch}` : word.dutch;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {word.article && (
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                  {word.article}
                </span>
              )}
              <Link href={`/words/${word.id}`} className="font-bold text-lg hover:text-primary truncate">
                {word.dutch}
              </Link>
              <Badge className={`text-xs ${levelColors[word.level] ?? ""}`} variant="secondary">
                {word.level}
              </Badge>
            </div>
            <p className="text-sm text-foreground mt-1">{word.english}</p>
            <p className="text-sm text-muted-foreground">{word.turkish}</p>
            <p className="text-xs text-muted-foreground mt-2 italic">
              {word.exampleSentence}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <SpeakButton text={fullDutch} />
            {masteryStatus && <MasteryBadge status={masteryStatus} />}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
