"use client";

import { useState, useRef } from "react";
import { blankSentence } from "@/lib/quiz";
import { normalizeDutch } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SessionResult } from "@/components/flashcard/SessionResult";
import { SpeakButton } from "@/components/words/SpeakButton";
import type { Word } from "@/generated/prisma/client";

interface FillInBlankProps {
  words: Word[];
  categoryId?: string;
}

export function FillInBlank({ words, categoryId }: FillInBlankProps) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [input, setInput] = useState("");
  const [checked, setChecked] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [done, setDone] = useState(false);
  const sessionId = useRef<string | null>(null);

  const word = words[index];
  const { before, blank, after } = blankSentence(word);

  async function ensureSession() {
    if (sessionId.current) return sessionId.current;
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "fill_blank", categoryId }),
    });
    const data = await res.json();
    sessionId.current = data.sessionId;
    return data.sessionId as string;
  }

  function useHint() {
    const letters = blank.split("");
    const revealIdx = Math.floor(Math.random() * letters.length);
    const hint = letters.map((c, i) => (i === revealIdx ? c : "_")).join(" ");
    setInput(hint.replace(/_/g, ""));
    setHintUsed(true);
  }

  async function handleCheck() {
    if (checked) return;
    const isCorrect = normalizeDutch(input) === normalizeDutch(blank);
    const score = isCorrect ? (hintUsed ? 0.5 : 1) : 0;
    if (score > 0) setCorrect((c) => c + (isCorrect ? 1 : 0));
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
      if (sessionId.current) {
        fetch(`/api/sessions/${sessionId.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            score: Math.round((correct / words.length) * 100),
            totalItems: words.length,
            correctItems: correct,
          }),
        });
      }
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setInput("");
      setChecked(false);
      setHintUsed(false);
    }
  }

  function retry() {
    setIndex(0);
    setCorrect(0);
    setInput("");
    setChecked(false);
    setHintUsed(false);
    setDone(false);
    sessionId.current = null;
  }

  if (done) return <SessionResult correct={correct} total={words.length} onRetry={retry} />;

  const isCorrect = normalizeDutch(input) === normalizeDutch(blank);

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <Progress value={(index / words.length) * 100} className="flex-1 h-2" />
        <span className="text-sm text-muted-foreground">{index + 1}/{words.length}</span>
      </div>

      <p className="text-xs text-muted-foreground text-center uppercase tracking-wide">Complete the sentence</p>

      <div className="text-center space-y-3 py-2">
        <p className="text-lg">
          {before}
          <span className="inline-block border-b-2 border-primary min-w-16 mx-1 text-primary font-medium">
            {checked ? blank : (input || "___")}
          </span>
          {after}
        </p>
        <div className="flex justify-center gap-2 text-sm text-muted-foreground">
          <span>{word.english}</span>
          <span>·</span>
          <span>{word.turkish}</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          <Input
            lang="nl"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") checked ? handleNext() : handleCheck(); }}
            placeholder={`Type in Dutch...`}
            disabled={checked}
            autoFocus
            className={checked ? (isCorrect ? "border-green-400 bg-green-50" : "border-red-400 bg-red-50") : ""}
          />
          {!checked && !hintUsed && (
            <Button variant="outline" onClick={useHint} className="shrink-0">Hint</Button>
          )}
        </div>

        {checked && (
          <div className="flex items-center gap-2">
            <p className={`text-sm font-medium ${isCorrect ? "text-green-600" : "text-red-500"}`}>
              {isCorrect ? "✓ Correct!" : `✗ The answer was: ${blank}`}
            </p>
            {!isCorrect && <SpeakButton text={blank} />}
          </div>
        )}
      </div>

      {!checked ? (
        <Button onClick={handleCheck} className="w-full" disabled={!input.trim()}>Check</Button>
      ) : (
        <Button onClick={handleNext} className="w-full">
          {index + 1 >= words.length ? "See Results" : "Next →"}
        </Button>
      )}
    </div>
  );
}
