import { Progress } from "@/components/ui/progress";
import type { CategoryStats } from "@/types";

export function CategoryProgress({ stat }: { stat: CategoryStats }) {
  const pct = stat.total > 0 ? Math.round((stat.mastered / stat.total) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{stat.nameEn}</span>
        <span className="text-muted-foreground">{stat.mastered}/{stat.total} mastered</span>
      </div>
      <Progress value={pct} className="h-2" />
      <div className="flex gap-3 text-xs text-muted-foreground">
        {stat.learning > 0 && <span className="text-yellow-600">{stat.learning} learning</span>}
        {stat.reviewing > 0 && <span className="text-blue-600">{stat.reviewing} reviewing</span>}
        {stat.mastered > 0 && <span className="text-green-600">{stat.mastered} mastered</span>}
      </div>
    </div>
  );
}
