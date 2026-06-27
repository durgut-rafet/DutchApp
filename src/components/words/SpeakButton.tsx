"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Volume2 } from "lucide-react";

function getVoice(): Promise<SpeechSynthesisVoice | null> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;

    function pick() {
      const voices = synth.getVoices();
      // Prefer an exact nl-NL voice, fall back to any Dutch voice
      const voice =
        voices.find((v) => v.lang === "nl-NL") ??
        voices.find((v) => v.lang.startsWith("nl")) ??
        null;
      return voice;
    }

    const immediate = pick();
    if (immediate) {
      resolve(immediate);
      return;
    }

    // Voices haven't loaded yet — wait for the event
    function onVoicesChanged() {
      synth.removeEventListener("voiceschanged", onVoicesChanged);
      resolve(pick());
    }
    synth.addEventListener("voiceschanged", onVoicesChanged);
    // Timeout fallback: speak without a specific voice but still set the lang
    setTimeout(() => {
      synth.removeEventListener("voiceschanged", onVoicesChanged);
      resolve(null);
    }, 1500);
  });
}

export function SpeakButton({
  text,
  onClick,
}: {
  text: string;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const [speaking, setSpeaking] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted || !("speechSynthesis" in window)) return null;

  async function speak(e: React.MouseEvent) {
    e.stopPropagation();
    onClick?.(e);

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "nl-NL";
    utterance.rate = 0.9;  // slightly slower for clarity

    const voice = await getVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={speak}
      className={speaking ? "text-primary animate-pulse" : "text-muted-foreground"}
      title="Listen"
    >
      <Volume2 className="h-4 w-4" />
    </Button>
  );
}
