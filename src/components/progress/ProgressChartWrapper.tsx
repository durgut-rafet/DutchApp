"use client";

import dynamic from "next/dynamic";

const ProgressChart = dynamic(
  () => import("./ProgressChart").then((m) => m.ProgressChart),
  { ssr: false, loading: () => <div className="h-44 animate-pulse bg-muted rounded-lg" /> }
);

export { ProgressChart };
