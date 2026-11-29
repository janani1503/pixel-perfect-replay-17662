import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HeartPulse } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VoiceCapture } from "@/components/voicecare/voice-capture";
import { ConfirmDialog, PageIntro, VoiceCareShell } from "@/components/voicecare/voicecare-shell";
import { useCareData } from "@/hooks/use-care-data";
import { speakAssistant } from "@/hooks/use-speech-recognition";
import { parseSymptomDuration, type VoiceLanguage } from "@/lib/voicecare-data";

export const Route = createFileRoute("/symptoms")({
  head: () => ({
    meta: [
      { title: "Symptom notes | VoiceCare" },
      { name: "description", content: "Record and review personal symptom notes with VoiceCare." },
      { property: "og:title", content: "Symptom notes | VoiceCare" },
      { property: "og:description", content: "Keep a clear history of how you have been feeling." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SymptomsPage,
});

function SymptomsPage() {
  const { data, setData } = useCareData();
  const [language, setLanguage] = useState<VoiceLanguage>("en-IN");
  const [command, setCommand] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const applyCommand = () => {
    if (command.trim()) {
      setDescription(command.trim());
      setDuration(parseSymptomDuration(command));
    }
  };

  const requestSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedMessage("");
    setConfirmOpen(true);
  };

  const saveSymptom = () => {
    setData((current) => ({
      ...current,
      symptoms: [...current.symptoms, {
        id: crypto.randomUUID(),
        description: description.trim(),
        duration: duration.trim() || "Not specified",
        createdAt: new Date().toISOString(),
      }],
    }));
    setConfirmOpen(false);
    setSavedMessage("Your symptom note was saved.");
    speakAssistant("I recorded your symptoms. Would you like to book a doctor appointment?", language);
    setDescription("");
    setDuration("");
    setCommand("");
  };

  return (
    <VoiceCareShell>
      <PageIntro
        eyebrow="Symptom notes"
        title="Tell us how you are feeling."
        description="Describe what you notice and for how long. Your note will be saved so you can review it later."
      />

      <div className="grid gap-9 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
        <section className="min-w-0 border-t-2 border-brand-coral pt-5" aria-labelledby="record-symptom-heading">
          <div className="mb-5">
            <h2 id="record-symptom-heading" className="text-xl font-bold">Record a symptom</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">For example: “I have fever and headache for three days.”</p>
          </div>
          <div className="mb-6">
            <VoiceCapture value={command} onChange={setCommand} language={language} onLanguageChange={setLanguage} />
            <Button type="button" variant="outline" onClick={applyCommand} disabled={!command.trim()} className="mt-3 min-h-11">
              Use recognized words
            </Button>
          </div>
          <form onSubmit={requestSave} className="grid gap-5">
            <div>
              <Label htmlFor="symptom-description" className="mb-2 block text-base">What are you feeling?</Label>
              <Input id="symptom-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe your symptoms" required className="min-h-12" />
            </div>
            <div>
              <Label htmlFor="symptom-duration" className="mb-2 block text-base">How long?</Label>
              <Input id="symptom-duration" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="For example, 3 days" className="min-h-12" />
            </div>
            <Button type="submit" className="min-h-12 w-full text-base sm:w-auto">Review symptom note</Button>
          </form>
          {savedMessage ? (
            <div role="status" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-accent px-4 py-3 text-accent-foreground">
              <span className="font-semibold">{savedMessage}</span>
              <Link to="/appointments" className="inline-flex items-center gap-2 font-bold underline underline-offset-4">
                Book a doctor <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          ) : null}
          <p className="mt-6 border-l-4 border-brand-sun pl-4 text-sm leading-6 text-muted-foreground">
            VoiceCare keeps notes only; it does not diagnose or recommend treatment. For urgent symptoms, contact a local health centre or emergency service.
          </p>
        </section>

        <section className="min-w-0 border-t-2 border-brand-blue pt-5" aria-labelledby="symptom-history-heading">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 id="symptom-history-heading" className="text-xl font-bold">Symptom history</h2>
              <p className="mt-1 text-sm text-muted-foreground">Saved on this device</p>
            </div>
            <span className="grid size-11 place-items-center rounded-md bg-brand-coral/15 text-brand-coral">
              <HeartPulse aria-hidden="true" className="size-5" />
            </span>
          </div>
          {data.symptoms.length ? (
            <ol className="divide-y divide-border border-y border-border">
              {[...data.symptoms].reverse().map((entry) => (
                <li key={entry.id} className="py-4">
                  <p className="break-words text-base font-semibold">{entry.description}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span>Duration: {entry.duration}</span>
                    <time dateTime={entry.createdAt}>{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(entry.createdAt))}</time>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="border-y border-border py-8">
              <p className="font-semibold">No symptom notes yet.</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Your notes will appear here after you save them.</p>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Save this symptom note?"
        description={<p>VoiceCare heard: <strong className="text-foreground">{description || "your symptom note"}</strong>. Duration: <strong className="text-foreground">{duration || "not specified"}</strong>.</p>}
        confirmLabel="Save note"
        onConfirm={saveSymptom}
      />
    </VoiceCareShell>
  );
}