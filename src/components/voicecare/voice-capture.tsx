import { useId } from "react";
import { LoaderCircle, Mic, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { voiceLanguages, type VoiceLanguage } from "@/lib/voicecare-data";

function isVoiceLanguage(value: string): value is VoiceLanguage {
  return voiceLanguages.some((language) => language.value === value);
}

export function VoiceCapture({
  value,
  onChange,
  language,
  onLanguageChange,
  variant = "compact",
  label = "Say or type what you need",
}: {
  value: string;
  onChange: (value: string) => void;
  language: VoiceLanguage;
  onLanguageChange: (language: VoiceLanguage) => void;
  variant?: "compact" | "hero";
  label?: string;
}) {
  const id = useId();
  const { listening, error, start, stop } = useSpeechRecognition(language, onChange);
  const isHero = variant === "hero";

  return (
    <div className={isHero ? "grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end" : "grid gap-4"}>
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <Label htmlFor={id} className={isHero ? "text-sm font-semibold text-primary-foreground" : "text-sm font-semibold"}>
            {label}
          </Label>
          <Select value={language} onValueChange={(value) => {
            if (isVoiceLanguage(value)) onLanguageChange(value);
          }}>
            <SelectTrigger aria-label="Speech language" className="h-10 w-auto min-w-36 bg-background text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {voiceLanguages.map((item) => (
                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Your words will appear here…"
          className={isHero ? "min-h-28 resize-y border-border bg-background text-foreground placeholder:text-muted-foreground" : "min-h-24 resize-y bg-background"}
          aria-describedby={error ? `${id}-message` : undefined}
        />
        <p
          id={`${id}-message`}
          aria-live="polite"
          className={error ? "mt-2 text-sm font-medium text-destructive" : `mt-2 min-h-5 text-sm ${isHero ? "text-primary-foreground" : "text-muted-foreground"}`}
        >
          {error ?? (listening ? "Listening… speak naturally, then pause." : "Your words are shown before anything is saved.")}
        </p>
      </div>
      <Button
        type="button"
        variant={isHero ? "secondary" : "default"}
        onClick={listening ? stop : start}
        aria-label={listening ? "Stop listening" : "Start voice command"}
        className={isHero
          ? `h-24 w-full flex-col gap-2 rounded-lg px-5 text-base font-bold shadow-care md:w-32 ${listening ? "voicecare-listening" : ""}`
          : `min-h-12 w-full px-5 text-base sm:w-auto ${listening ? "voicecare-listening" : ""}`}
      >
        {listening ? <LoaderCircle aria-hidden="true" className="size-6 animate-spin" /> : isHero ? <Mic aria-hidden="true" className="size-8" /> : <Mic aria-hidden="true" className="size-5" />}
        <span>{listening ? "Listening" : isHero ? "Start speaking" : "Speak"}</span>
        {listening ? <Square aria-hidden="true" className="size-3" /> : null}
      </Button>
    </div>
  );
}