interface StreakBadgeProps {
  currentStreak: number;
  longestStreak: number;
}

export function StreakBadge({ currentStreak, longestStreak }: StreakBadgeProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="text-center">
        <div className="text-3xl font-bold flex items-center gap-1">
          <span className={currentStreak >= 7 ? "animate-pulse" : ""}>🔥</span>
          {currentStreak}
        </div>
        <p className="text-xs text-muted-foreground">Day streak</p>
      </div>
      <div className="text-center">
        <div className="text-2xl font-semibold text-muted-foreground">{longestStreak}</div>
        <p className="text-xs text-muted-foreground">Best streak</p>
      </div>
    </div>
  );
}
