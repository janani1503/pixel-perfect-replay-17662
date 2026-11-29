import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VoiceCapture } from "@/components/voicecare/voice-capture";
import { ConfirmDialog, PageIntro, VoiceCareShell } from "@/components/voicecare/voicecare-shell";
import { useCareData } from "@/hooks/use-care-data";
import { speakAssistant } from "@/hooks/use-speech-recognition";
import { formatDate, getLocalDateString, type VoiceLanguage } from "@/lib/voicecare-data";

const clinics = [
  { name: "Apollo Clinic", note: "Clinic" },
  { name: "Government PHC", note: "Primary health centre" },
  { name: "City Care Clinic", note: "Clinic" },
];

export const Route = createFileRoute("/appointments")({
  head: () => ({
    meta: [
      { title: "Doctor appointments | VoiceCare" },
      { name: "description", content: "Choose a clinic and date for a sample doctor appointment with VoiceCare." },
      { property: "og:title", content: "Doctor appointments | VoiceCare" },
      { property: "og:description", content: "Review sample clinics and confirm an appointment date." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const { data, setData } = useCareData();
  const [language, setLanguage] = useState<VoiceLanguage>("en-IN");
  const [command, setCommand] = useState("");
  const [clinic, setClinic] = useState(clinics[0]?.name ?? "");
  const [date, setDate] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const applyCommand = () => {
    const text = command.toLowerCase();
    if (/tomorrow|naalaiku|kal|நாளை|कल/.test(text)) setDate(getLocalDateString(1));
    speakAssistant("I found nearby clinics. Please choose one.", language);
  };

  const requestBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedMessage("");
    setConfirmOpen(true);
  };

  const confirmBooking = () => {
    setData((current) => ({
      ...current,
      appointments: [...current.appointments, {
        id: crypto.randomUUID(),
        clinic,
        date,
        createdAt: new Date().toISOString(),
      }],
    }));
    setConfirmOpen(false);
    setSavedMessage("Appointment confirmed for this demo.");
    speakAssistant("Your appointment is confirmed.", language);
    setDate("");
    setCommand("");
  };

  return (
    <VoiceCareShell>
      <PageIntro
        eyebrow="Doctor appointment"
        title="Choose a clinic and date."
        description="Tell VoiceCare when you would like to go, then review the clinic and date before confirming."
      />

      <div className="grid gap-9 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
        <section className="min-w-0 border-t-2 border-brand-blue pt-5" aria-labelledby="book-appointment-heading">
          <div className="mb-5">
            <h2 id="book-appointment-heading" className="text-xl font-bold">Find a sample clinic</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Try: “Book an appointment tomorrow.”</p>
          </div>
          <div className="mb-6">
            <VoiceCapture value={command} onChange={setCommand} language={language} onLanguageChange={setLanguage} />
            <Button type="button" variant="outline" onClick={applyCommand} disabled={!command.trim()} className="mt-3 min-h-11">
              Use recognized words
            </Button>
          </div>
          <form onSubmit={requestBooking} className="grid gap-5">
            <fieldset>
              <legend className="mb-3 text-base font-semibold">Choose a clinic</legend>
              <div className="grid gap-2">
                {clinics.map((item) => (
                  <label key={item.name} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-md border px-4 py-3 transition-colors ${clinic === item.name ? "border-primary bg-secondary" : "border-border bg-card hover:bg-muted"}`}>
                    <input type="radio" name="clinic" value={item.name} checked={clinic === item.name} onChange={() => setClinic(item.name)} className="size-5 accent-primary" />
                    <MapPin aria-hidden="true" className="size-5 shrink-0 text-primary" />
                    <span>
                      <span className="block font-bold">{item.name}</span>
                      <span className="block text-sm text-muted-foreground">{item.note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <Label htmlFor="appointment-date" className="mb-2 block text-base">Appointment date</Label>
              <Input id="appointment-date" type="date" min={getLocalDateString()} value={date} onChange={(event) => setDate(event.target.value)} required className="min-h-12" />
            </div>
            <Button type="submit" className="min-h-12 w-full text-base sm:w-auto">Review appointment</Button>
          </form>
          {savedMessage ? <p role="status" className="mt-4 rounded-md bg-accent px-4 py-3 text-base font-semibold text-accent-foreground">{savedMessage}</p> : null}
        </section>

        <section className="min-w-0 border-t-2 border-brand-sun pt-5" aria-labelledby="appointments-heading">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 id="appointments-heading" className="text-xl font-bold">Your appointments</h2>
              <p className="mt-1 text-sm text-muted-foreground">Saved in this demo on this device</p>
            </div>
            <span className="grid size-11 place-items-center rounded-md bg-brand-sun/35 text-foreground">
              <CalendarDays aria-hidden="true" className="size-5" />
            </span>
          </div>
          {data.appointments.length ? (
            <ul className="divide-y divide-border border-y border-border">
              {[...data.appointments].reverse().map((appointment) => (
                <li key={appointment.id} className="flex items-start gap-3 py-4">
                  <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-md bg-brand-sky text-brand-blue">
                    <CalendarDays aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="break-words font-bold">{appointment.clinic}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{formatDate(appointment.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-y border-border py-8">
              <p className="font-semibold">No appointments yet.</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Confirmed sample bookings will appear here.</p>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm this appointment?"
        description={<p>Choose <strong className="text-foreground">{clinic}</strong> on <strong className="text-foreground">{date ? formatDate(date) : "your chosen date"}</strong>. This is a demo confirmation, not a live clinic booking.</p>}
        confirmLabel="Confirm appointment"
        onConfirm={confirmBooking}
      />
    </VoiceCareShell>
  );
}