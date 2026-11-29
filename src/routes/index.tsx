import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, HeartPulse, Pill, Stethoscope, Volume2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { VoiceCapture } from "@/components/voicecare/voice-capture";
import { PageIntro, VoiceCareShell } from "@/components/voicecare/voicecare-shell";
import { useCareData } from "@/hooks/use-care-data";
import { speakAssistant } from "@/hooks/use-speech-recognition";
import { detectVoiceIntent, type VoiceIntentPath, type VoiceLanguage } from "@/lib/voicecare-data";

const quickLinks: Array<{
  to: VoiceIntentPath;
  title: string;
  description: string;
  icon: typeof Pill;
  color: string;
}> = [
  { to: "/medicines", title: "Medicine reminders", description: "Keep the next dose easy to remember.", icon: Pill, color: "bg-brand-sky text-brand-blue" },
  { to: "/symptoms", title: "Report a symptom", description: "Save how you are feeling in your own words.", icon: HeartPulse, color: "bg-brand-mint/25 text-accent-foreground" },
  { to: "/appointments", title: "Book a doctor", description: "Choose a nearby clinic and a date.", icon: CalendarCheck, color: "bg-brand-sun/35 text-foreground" },
  { to: "/family", title: "Family updates", description: "Prepare a simple update for someone close.", icon: Stethoscope, color: "bg-brand-coral/15 text-foreground" },
];

const destinationLabels: Record<VoiceIntentPath, string> = {
  "/medicines": "Review medicine reminder",
  "/symptoms": "Open symptom notes",
  "/appointments": "Choose a clinic",
  "/family": "Prepare a family update",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VoiceCare | Your voice-first care assistant" },
      { name: "description", content: "Manage medicine reminders, symptom notes, appointments, and family updates with VoiceCare." },
      { property: "og:title", content: "VoiceCare | Your voice-first care assistant" },
      { property: "og:description", content: "A calm, voice-first place to keep everyday care organized." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data, ready } = useCareData();
  const [command, setCommand] = useState("");
  const [language, setLanguage] = useState<VoiceLanguage>("en-IN");
  const intent = detectVoiceIntent(command);

  return (
    <VoiceCareShell>
      <PageIntro
        eyebrow="Voice-first care"
        title="Welcome to VoiceCare."
        description="A little help with your daily care, whenever you need it. Speak naturally or type a request."
      />

      <section className="mb-9 overflow-hidden rounded-lg bg-primary px-5 py-6 text-primary-foreground shadow-care sm:px-8 sm:py-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="mb-2 text-sm font-bold uppercase tracking-wide text-primary-foreground/80">Your care companion</p>
            <h2 className="text-2xl font-bold leading-tight sm:text-3xl">How can I help you today?</h2>
            <p className="mt-2 max-w-xl text-base leading-7 text-primary-foreground/90">
              Try a medicine reminder, tell me how you feel, or ask to book a doctor.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => speakAssistant("Welcome to VoiceCare. How can I help you today?", language)}
            className="min-h-11 bg-background text-foreground hover:bg-secondary"
          >
            <Volume2 aria-hidden="true" />
            Hear welcome
          </Button>
        </div>
        <VoiceCapture
          value={command}
          onChange={setCommand}
          language={language}
          onLanguageChange={setLanguage}
          variant="hero"
          label="Say or type a request"
        />
        {command.trim() ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary-foreground/25 bg-primary-foreground/10 px-4 py-3">
            <p className="text-sm sm:text-base">
              {intent ? "I understood. Please review this before continuing." : "I heard your words. Choose a care section to continue."}
            </p>
            {intent ? (
              <Link to={intent}>
                <Button variant="secondary" className="min-h-11 bg-background text-foreground hover:bg-secondary">
                  {destinationLabels[intent]}
                  <ArrowRight aria-hidden="true" />
                </Button>
              </Link>
            ) : null}
          </div>
        ) : null}
        <p className="mt-5 text-sm leading-6 text-primary-foreground/80">
          “Remind me to take diabetes medicine at 8 PM” · “Kal doctor appointment book karo”
        </p>
      </section>

      <section aria-label="Care summary" className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card px-5 py-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">Medicine reminders</p>
            <Pill aria-hidden="true" className="size-5 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold">{ready ? data.reminders.length : "—"}</p>
          <p className="mt-1 text-sm text-muted-foreground">Saved on this device</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-5 py-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">Symptom notes</p>
            <HeartPulse aria-hidden="true" className="size-5 text-brand-coral" />
          </div>
          <p className="mt-3 text-3xl font-bold">{ready ? data.symptoms.length : "—"}</p>
          <p className="mt-1 text-sm text-muted-foreground">Your recent notes</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-5 py-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">Appointments</p>
            <CalendarCheck aria-hidden="true" className="size-5 text-accent-foreground" />
          </div>
          <p className="mt-3 text-3xl font-bold">{ready ? data.appointments.length : "—"}</p>
          <p className="mt-1 text-sm text-muted-foreground">Clinics you have chosen</p>
        </div>
      </section>

      <section aria-labelledby="quick-access-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">Quick access</p>
            <h2 id="quick-access-heading" className="mt-1 text-2xl font-bold">What would you like to do?</h2>
          </div>
          <p className="text-sm text-muted-foreground">Choose a care section</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex min-h-40 flex-col rounded-lg border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-care focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={`mb-4 grid size-11 place-items-center rounded-md ${item.color}`}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="flex items-center justify-between gap-2 text-base font-bold">
                  {item.title}
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1" />
                </span>
                <span className="mt-1 text-sm leading-6 text-muted-foreground">{item.description}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <p className="mt-10 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        VoiceCare is a demo for organizing everyday care. It does not diagnose symptoms or replace a health professional.
      </p>
    </VoiceCareShell>
  );
}