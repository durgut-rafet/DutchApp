"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ChartData {
  date: string;
  sessions: number;
  correct: number;
}

export function ProgressChart({ data }: { data: ChartData[] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
        No activity yet. Start learning!
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
          formatter={(value, name) => [value, name === "correct" ? "Correct" : "Sessions"]}
        />
        <Bar dataKey="sessions" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} name="sessions" />
        <Bar dataKey="correct" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="correct" />
      </BarChart>
    </ResponsiveContainer>
  );
}
