"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { FlashCard } from "./FlashCard";
import { SessionResult } from "./SessionResult";
import { Progress } from "@/components/ui/progress";
import type { Word } from "@/generated/prisma/client";

type TargetLang = "en" | "tr";

interface FlashCardSessionProps {
  words: Word[];
  categoryId?: string;
  level?: string;
}

export function FlashCardSession({ words, categoryId, level }: FlashCardSessionProps) {
  const [queue, setQueue] = useState<Word[]>(words);

  useEffect(() => {
    setQueue([...words].sort(() => Math.random() - 0.5));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [targetLang, setTargetLang] = useState<TargetLang>("en");
  const sessionId = useRef<string | null>(null);

  async function ensureSession() {
    if (sessionId.current) return sessionId.current;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "flashcard", categoryId, level }),
    });
    const data = await res.json();
    sessionId.current = data.sessionId;
    return data.sessionId as string;
  }

  const handleAnswer = useCallback(async (isCorrect: boolean) => {
    const word = queue[index];
    const sid = await ensureSession();

    fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sid, wordId: word.id, correct: isCorrect }),
    });

    if (isCorrect) setCorrect((c) => c + 1);

    if (index + 1 >= queue.length) {
      const totalCorrect = correct + (isCorrect ? 1 : 0);
      fetch(`/api/sessions/${sid}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: Math.round((totalCorrect / queue.length) * 100),
          totalItems: queue.length,
          correctItems: totalCorrect,
        }),
      });
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, queue, correct]);

  function retry() {
    setQueue([...words].sort(() => Math.random() - 0.5));
    setIndex(0);
    setCorrect(0);
    setDone(false);
    sessionId.current = null;
  }

  if (done) {
    return <SessionResult correct={correct} total={queue.length} onRetry={retry} />;
  }

  const word = queue[index];
  const progressValue = (index / queue.length) * 100;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <Progress value={progressValue} className="flex-1 h-2" />
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {index + 1} / {queue.length}
        </span>
        <div className="flex rounded-lg border overflow-hidden shrink-0">
          <button
            onClick={() => setTargetLang("en")}
            className={`px-2.5 py-1 text-xs font-medium transition-colors ${
              targetLang === "en"
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setTargetLang("tr")}
            className={`px-2.5 py-1 text-xs font-medium transition-colors ${
              targetLang === "tr"
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            TR
          </button>
        </div>
      </div>
      <FlashCard key={word.id} word={word} targetLang={targetLang} onAnswer={handleAnswer} />
    </div>
  );
}
