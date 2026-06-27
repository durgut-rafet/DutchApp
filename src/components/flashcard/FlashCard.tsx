"use client";

import { useState } from "react";
import { SpeakButton } from "@/components/words/SpeakButton";
import type { Word } from "@/generated/prisma/client";

type TargetLang = "en" | "tr";

interface FlashCardProps {
  word: Word;
  targetLang?: TargetLang;
  onAnswer: (correct: boolean) => void;
}

export function FlashCard({ word, targetLang = "en", onAnswer }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false);
  const fullDutch = word.article ? `${word.article} ${word.dutch}` : word.dutch;

  function handleFlip() {
    setFlipped((f) => !f);
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      <div
        className="relative h-64 cursor-pointer"
        style={{ perspective: "1000px" }}
        onClick={handleFlip}
      >
        <div
          className="relative w-full h-full transition-transform duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border bg-card shadow-md p-6 select-none"
            style={{ backfaceVisibility: "hidden" }}
          >
            {word.article && (
              <span className="text-sm font-medium text-blue-500 mb-2">{word.article}</span>
            )}
            <div className="flex items-center gap-2">
              <p className="text-4xl font-bold text-center">{word.dutch}</p>
              <SpeakButton text={fullDutch} />
            </div>
            <p className="text-xs text-muted-foreground mt-4">Tap to flip</p>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border bg-card shadow-md p-6 select-none"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-2xl font-bold text-center mb-3">
              {targetLang === "en" ? word.english : word.turkish}
            </p>
            <hr className="w-full border-border my-2" />
            <div className="flex items-start gap-2 mt-1">
              <p className="text-sm italic text-center text-muted-foreground flex-1">{word.exampleSentence}</p>
              <SpeakButton text={word.exampleSentence} />
            </div>
          </div>
        </div>
      </div>

      {flipped && (
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => { setFlipped(false); onAnswer(false); }}
            className="flex-1 max-w-40 py-3 rounded-xl border-2 border-red-200 bg-red-50 text-red-700 font-medium hover:bg-red-100 transition-colors"
          >
            ✗ Don&apos;t know it
          </button>
          <button
            onClick={() => { setFlipped(false); onAnswer(true); }}
            className="flex-1 max-w-40 py-3 rounded-xl border-2 border-green-200 bg-green-50 text-green-700 font-medium hover:bg-green-100 transition-colors"
          >
            ✓ Know it!
          </button>
        </div>
      )}

      {!flipped && (
        <p className="text-center text-sm text-muted-foreground">Tap the card to reveal the answer</p>
      )}
    </div>
  );
}
