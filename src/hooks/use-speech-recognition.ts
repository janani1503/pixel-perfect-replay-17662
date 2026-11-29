import { useEffect, useRef, useState } from "react";

import type { VoiceLanguage } from "@/lib/voicecare-data";

interface RecognitionAlternative {
  transcript: string;
  confidence?: number;
}

interface RecognitionResult {
  0?: RecognitionAlternative;
  isFinal?: boolean;
}

interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}

interface RecognitionErrorEvent {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type RecognitionConstructor = new () => SpeechRecognitionLike;

interface SpeechWindow extends Window {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
}

export function useSpeechRecognition(
  language: VoiceLanguage,
  onTranscript: (transcript: string) => void,
) {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stop = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const start = () => {
    setError(null);
    if (typeof window === "undefined") return;

    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setError("Voice input is not available in this browser. You can type your words instead.");
      return;
    }

    try {
      recognitionRef.current?.stop();
      const recognition = new Recognition();
      recognition.lang = language;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const result = event.results[event.resultIndex] ?? event.results[0];
        const alternative = result?.[0];
        if (!alternative) return;
        if (typeof alternative.confidence === "number" && alternative.confidence < 0.43) {
          setError("I could not hear clearly. Please repeat.");
          setListening(false);
          return;
        }
        const transcript = alternative.transcript.trim();
        if (transcript) onTranscript(transcript);
      };
      recognition.onerror = (event) => {
        setListening(false);
        setError(
          event.error === "not-allowed"
            ? "Please allow microphone access, or type your words instead."
            : "I could not hear clearly. Please repeat.",
        );
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setError("I could not start voice input. Please try again or type your words.");
    }
  };

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  return { listening, error, start, stop };
}

export function speakAssistant(message: string, language: VoiceLanguage): void {
  if (typeof window === "undefined" || typeof window.speechSynthesis === "undefined") return;
  if (typeof SpeechSynthesisUtterance === "undefined") return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = language;
  window.speechSynthesis.speak(utterance);
}