"use client";

import { useState, useRef } from "react";
import { generateMatchingPairs } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SessionResult } from "@/components/flashcard/SessionResult";
import type { Word } from "@/generated/prisma/client";

interface MatchingGameProps {
  words: Word[];
  categoryId?: string;
}

export function MatchingGame({ words, categoryId }: MatchingGameProps) {
  const batch = words.slice(0, 6);
  const { dutch, translations } = generateMatchingPairs(batch);

  const [selectedDutch, setSelectedDutch] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const sessionId = useRef<string | null>(null);
  const [currentDutch, setCurrentDutch] = useState(dutch);
  const [currentTranslations, setCurrentTranslations] = useState(translations);

  async function ensureSession() {
    if (sessionId.current) return sessionId.current;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "matching", categoryId }),
    });
    const data = await res.json();
    sessionId.current = data.sessionId;
    return data.sessionId as string;
  }

  async function handleTranslationClick(id: string) {
    if (!selectedDutch) return;
    if (matched.has(selectedDutch)) return;

    const isCorrect = selectedDutch === id;
    const sid = await ensureSession();

    fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sid, wordId: id, correct: isCorrect }),
    });

    if (isCorrect) {
      setMatched((m) => new Set([...m, id]));
      setCorrect((c) => c + 1);
      setSelectedDutch(null);

      if (matched.size + 1 >= batch.length) {
        fetch(`/api/sessions/${sid}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            score: Math.round(((correct + 1) / batch.length) * 100),
            totalItems: batch.length,
            correctItems: correct + 1,
          }),
        });
        setDone(true);
      }
    } else {
      setErrors((e) => new Set([...e, id]));
      setTimeout(() => {
        setErrors((e) => { const n = new Set(e); n.delete(id); return n; });
        setSelectedDutch(null);
      }, 800);
    }
  }

  function retry() {
    const newBatch = words.slice(0, 6);
    const { dutch: d, translations: t } = generateMatchingPairs(newBatch);
    setCurrentDutch(d);
    setCurrentTranslations(t);
    setSelectedDutch(null);
    setMatched(new Set());
    setErrors(new Set());
    setCorrect(0);
    setDone(false);
    sessionId.current = null;
  }

  if (done) return <SessionResult correct={correct} total={batch.length} onRetry={retry} />;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <p className="text-center text-sm text-muted-foreground">Click a Dutch word, then its translation</p>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide text-center mb-3">Dutch</p>
          {currentDutch.map((item) => (
            <button
              key={item.id}
              onClick={() => !matched.has(item.id) && setSelectedDutch(item.id)}
              className={cn(
                "w-full p-3 rounded-xl border-2 text-sm font-medium transition-all",
                matched.has(item.id) && "border-green-400 bg-green-50 text-green-700 cursor-default",
                !matched.has(item.id) && selectedDutch === item.id && "border-primary bg-primary/5",
                !matched.has(item.id) && selectedDutch !== item.id && "border-border hover:border-muted-foreground"
              )}
            >
              {item.text}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide text-center mb-3">Translation</p>
          {currentTranslations.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTranslationClick(item.id)}
              className={cn(
                "w-full p-3 rounded-xl border-2 text-sm transition-all",
                matched.has(item.id) && "border-green-400 bg-green-50 text-green-700 cursor-default",
                errors.has(item.id) && "border-red-400 bg-red-50 text-red-700",
                !matched.has(item.id) && !errors.has(item.id) && "border-border hover:border-muted-foreground",
                selectedDutch && !matched.has(item.id) && "cursor-pointer"
              )}
            >
              {item.text}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <Button variant="outline" onClick={retry}>Restart</Button>
      </div>
    </div>
  );
}
