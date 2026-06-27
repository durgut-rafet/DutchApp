"use client";

import { useState, useRef } from "react";
import { normalizeDutch, letterDiff } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SessionResult } from "@/components/flashcard/SessionResult";
import { SpeakButton } from "@/components/words/SpeakButton";
import type { Word } from "@/generated/prisma/client";

interface WritingTestProps {
  words: Word[];
  categoryId?: string;
}

export function WritingTest({ words, categoryId }: WritingTestProps) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [input, setInput] = useState("");
  const [checked, setChecked] = useState(false);
  const [done, setDone] = useState(false);
  const sessionId = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const word = words[index];

  async function ensureSession() {
    if (sessionId.current) return sessionId.current;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "writing", categoryId }),
    });
    const data = await res.json();
    sessionId.current = data.sessionId;
    return data.sessionId as string;
  }

  async function handleCheck() {
    if (checked) return;
    const isCorrect = normalizeDutch(input) === normalizeDutch(word.dutch);
    if (isCorrect) setCorrect((c) => c + 1);
    setChecked(true);

    const sid = await ensureSession();
    fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sid, wordId: word.id, correct: isCorrect, typedAnswer: input }),
    });
  }

  function handleNext() {
    if (index + 1 >= words.length) {
      const totalCorrect = correct;
      if (sessionId.current) {
        fetch(`/api/sessions/${sessionId.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            score: Math.round((totalCorrect / words.length) * 100),
            totalItems: words.length,
            correctItems: totalCorrect,
          }),
        });
      }
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setInput("");
      setChecked(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  function retry() {
    setIndex(0);
    setCorrect(0);
    setInput("");
    setChecked(false);
    setDone(false);
    sessionId.current = null;
  }

  if (done) return <SessionResult correct={correct} total={words.length} onRetry={retry} />;

  const isCorrect = normalizeDutch(input) === normalizeDutch(word.dutch);
  const diff = checked ? letterDiff(word.dutch, input) : null;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <Progress value={(index / words.length) * 100} className="flex-1 h-2" />
        <span className="text-sm text-muted-foreground">{index + 1}/{words.length}</span>
      </div>

      <div className="text-center space-y-3 py-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Type the Dutch word</p>
        <p className="text-2xl font-bold">{word.english}</p>
        <p className="text-lg text-muted-foreground">{word.turkish}</p>
      </div>

      <div className="space-y-3">
        <Input
          ref={inputRef}
          lang="nl"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") checked ? handleNext() : handleCheck(); }}
          placeholder="Type in Dutch..."
          disabled={checked}
          autoFocus
          className={checked ? (isCorrect ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50") : ""}
        />

        {checked && !isCorrect && diff && (
          <div className="text-sm">
            <span className="text-muted-foreground">Correct: </span>
            {diff.map((d, i) => (
              <span
                key={i}
                className={
                  d.status === "correct" ? "text-green-600" :
                  d.status === "wrong" ? "text-red-500" :
                  "text-gray-400"
                }
              >
                {d.char}
              </span>
            ))}
            <SpeakButton text={word.dutch} />
          </div>
        )}

        {checked && isCorrect && (
          <p className="text-sm text-green-600 font-medium">✓ Correct!</p>
        )}
      </div>

      {!checked ? (
        <Button onClick={handleCheck} className="w-full" disabled={!input.trim()}>
          Check
        </Button>
      ) : (
        <Button onClick={handleNext} className="w-full">
          {index + 1 >= words.length ? "See Results" : "Next →"}
        </Button>
      )}
    </div>
  );
}
