import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MasteryStatus } from "@/types";

const config: Record<MasteryStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-gray-100 text-gray-700 border-gray-200" },
  learning: { label: "Learning", className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  reviewing: { label: "Reviewing", className: "bg-blue-100 text-blue-700 border-blue-200" },
  mastered: { label: "Mastered", className: "bg-green-100 text-green-700 border-green-200" },
};

export function MasteryBadge({ status }: { status: MasteryStatus }) {
  const { label, className } = config[status];
  return (
    <Badge variant="outline" className={cn("text-xs", className)}>
      {label}
    </Badge>
  );
}
