"use client";

import { useState, useRef } from "react";
import { generateDistractors } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SessionResult } from "@/components/flashcard/SessionResult";
import type { Word } from "@/generated/prisma/client";

interface MultipleChoiceProps {
  words: Word[];
  categoryId?: string;
}

export function MultipleChoice({ words, categoryId }: MultipleChoiceProps) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const sessionId = useRef<string | null>(null);

  const word = words[index];
  const options = generateDistractors(word, words).concat(word);
  const [shuffled] = useState(() => [...options].sort(() => Math.random() - 0.5));

  const [shuffledOptions, setShuffledOptions] = useState<Word[]>(() =>
    generateDistractors(words[0], words).concat(words[0]).sort(() => Math.random() - 0.5)
  );

  async function ensureSession() {
    if (sessionId.current) return sessionId.current;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "multiple_choice", categoryId }),
    });
    const data = await res.json();
    sessionId.current = data.sessionId;
    return data.sessionId as string;
  }

  async function handleSelect(optionId: string) {
    if (selected !== null) return;
    setSelected(optionId);
    const isCorrect = optionId === word.id;
    if (isCorrect) setCorrect((c) => c + 1);

    const sid = await ensureSession();
    fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sid, wordId: word.id, correct: isCorrect }),
    });

    setTimeout(() => {
      if (index + 1 >= words.length) {
        const totalCorrect = correct + (isCorrect ? 1 : 0);
        fetch(`/api/sessions/${sid}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            score: Math.round((totalCorrect / words.length) * 100),
            totalItems: words.length,
            correctItems: totalCorrect,
          }),
        });
        setDone(true);
      } else {
        const nextWord = words[index + 1];
        setShuffledOptions(
          generateDistractors(nextWord, words).concat(nextWord).sort(() => Math.random() - 0.5)
        );
        setIndex((i) => i + 1);
        setSelected(null);
      }
    }, 900);
  }

  function retry() {
    setIndex(0);
    setCorrect(0);
    setSelected(null);
    setDone(false);
    sessionId.current = null;
    const first = words[0];
    setShuffledOptions(generateDistractors(first, words).concat(first).sort(() => Math.random() - 0.5));
  }

  if (done) return <SessionResult correct={correct} total={words.length} onRetry={retry} />;

  void shuffled; // suppress unused warning

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <Progress value={(index / words.length) * 100} className="flex-1 h-2" />
        <span className="text-sm text-muted-foreground">{index + 1}/{words.length}</span>
      </div>

      <div className="text-center space-y-1 py-4">
        {word.article && <p className="text-sm text-blue-500 font-medium">{word.article}</p>}
        <p className="text-3xl font-bold">{word.dutch}</p>
        <p className="text-xs text-muted-foreground">Choose the correct translation</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {shuffledOptions.map((option) => {
          const state = selected === null
            ? "idle"
            : option.id === word.id
            ? "correct"
            : option.id === selected
            ? "wrong"
            : "dim";

          return (
            <button
              key={option.id}
              onClick={() => handleSelect(option.id)}
              className={cn(
                "p-4 rounded-xl border-2 text-sm font-medium transition-all text-left",
                state === "idle" && "border-border hover:border-primary hover:bg-accent",
                state === "correct" && "border-green-400 bg-green-50 text-green-800",
                state === "wrong" && "border-red-400 bg-red-50 text-red-800",
                state === "dim" && "border-border opacity-50"
              )}
            >
              <p className="font-medium">{option.english}</p>
              <p className="text-xs text-muted-foreground">{option.turkish}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
