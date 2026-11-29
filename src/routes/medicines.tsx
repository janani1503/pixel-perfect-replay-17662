import { createFileRoute } from "@tanstack/react-router";
import { Clock3, Pill, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VoiceCapture } from "@/components/voicecare/voice-capture";
import { ConfirmDialog, PageIntro, VoiceCareShell } from "@/components/voicecare/voicecare-shell";
import { useCareData } from "@/hooks/use-care-data";
import { speakAssistant } from "@/hooks/use-speech-recognition";
import { formatTime, parseReminderCommand, type VoiceLanguage } from "@/lib/voicecare-data";

export const Route = createFileRoute("/medicines")({
  head: () => ({
    meta: [
      { title: "Medicine reminders | VoiceCare" },
      { name: "description", content: "Create and review voice-friendly medicine reminders with VoiceCare." },
      { property: "og:title", content: "Medicine reminders | VoiceCare" },
      { property: "og:description", content: "Keep medicine reminders clear and easy to review." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MedicinesPage,
});

function MedicinesPage() {
  const { data, setData } = useCareData();
  const [language, setLanguage] = useState<VoiceLanguage>("en-IN");
  const [command, setCommand] = useState("");
  const [medicine, setMedicine] = useState("");
  const [time, setTime] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const applyCommand = () => {
    const parsed = parseReminderCommand(command);
    if (parsed.medicine) setMedicine(parsed.medicine);
    if (parsed.time) setTime(parsed.time);
    if (parsed.medicine || parsed.time) {
      const timeText = parsed.time ? ` at ${formatTime(parsed.time)}` : "";
      speakAssistant(`I understood ${parsed.medicine || "your medicine"}${timeText}. Please review it before saving.`, language);
    }
  };

  const requestSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedMessage("");
    setConfirmOpen(true);
  };

  const saveReminder = () => {
    setData((current) => ({
      ...current,
      reminders: [...current.reminders, {
        id: crypto.randomUUID(),
        medicine: medicine.trim(),
        time,
        createdAt: new Date().toISOString(),
      }],
    }));
    setConfirmOpen(false);
    setSavedMessage("Reminder saved successfully.");
    speakAssistant("Reminder saved successfully.", language);
    setMedicine("");
    setTime("");
    setCommand("");
  };

  const removeReminder = (id: string) => {
    setData((current) => ({ ...current, reminders: current.reminders.filter((reminder) => reminder.id !== id) }));
  };

  return (
    <VoiceCareShell>
      <PageIntro
        eyebrow="Medicine reminders"
        title="A gentle nudge, right on time."
        description="Say the medicine and time you want to remember. Check what VoiceCare heard before you save it."
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
        <section className="min-w-0 border-t-2 border-primary pt-5" aria-labelledby="new-reminder-heading">
          <div className="mb-5">
            <h2 id="new-reminder-heading" className="text-xl font-bold">Add a reminder</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">For example: “Remind me to take diabetes medicine at 8 PM.”</p>
          </div>

          <div className="mb-6">
            <VoiceCapture value={command} onChange={setCommand} language={language} onLanguageChange={setLanguage} />
            <Button type="button" variant="outline" onClick={applyCommand} disabled={!command.trim()} className="mt-3 min-h-11">
              Use recognized words
            </Button>
          </div>

          <form onSubmit={requestSave} className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="medicine-name" className="mb-2 block text-base">Medicine name</Label>
              <Input id="medicine-name" value={medicine} onChange={(event) => setMedicine(event.target.value)} placeholder="For example, diabetes medicine" required className="min-h-12" />
            </div>
            <div>
              <Label htmlFor="medicine-time" className="mb-2 block text-base">Reminder time</Label>
              <Input id="medicine-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} required className="min-h-12" />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="min-h-12 w-full text-base">Review reminder</Button>
            </div>
          </form>
          {savedMessage ? <p role="status" className="mt-4 rounded-md bg-accent px-4 py-3 text-base font-semibold text-accent-foreground">{savedMessage}</p> : null}
        </section>

        <section className="min-w-0 border-t-2 border-brand-mint pt-5" aria-labelledby="saved-reminders-heading">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 id="saved-reminders-heading" className="text-xl font-bold">Saved reminders</h2>
              <p className="mt-1 text-sm text-muted-foreground">Stored on this device</p>
            </div>
            <span className="grid size-11 place-items-center rounded-md bg-brand-mint/25 text-accent-foreground">
              <Clock3 aria-hidden="true" className="size-5" />
            </span>
          </div>
          {data.reminders.length ? (
            <ul className="divide-y divide-border border-y border-border">
              {data.reminders.map((reminder) => (
                <li key={reminder.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-md bg-brand-sky text-brand-blue">
                      <Pill aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="break-words font-bold">{reminder.medicine}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{formatTime(reminder.time)}</p>
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${reminder.medicine} reminder`} onClick={() => removeReminder(reminder.id)}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-y border-border py-8">
              <p className="font-semibold">No reminders yet.</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Your saved medicine times will appear here.</p>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Save this medicine reminder?"
        description={<p>You said <strong className="text-foreground">{medicine || "a medicine"}</strong> at <strong className="text-foreground">{time ? formatTime(time) : "a time"}</strong>. Save this reminder on this device?</p>}
        confirmLabel="Save reminder"
        onConfirm={saveReminder}
      />
    </VoiceCareShell>
  );
}