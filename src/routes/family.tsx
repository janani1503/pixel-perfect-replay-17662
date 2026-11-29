import { createFileRoute } from "@tanstack/react-router";
import { BellRing, HeartHandshake } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoiceCapture } from "@/components/voicecare/voice-capture";
import { ConfirmDialog, PageIntro, VoiceCareShell } from "@/components/voicecare/voicecare-shell";
import { useCareData } from "@/hooks/use-care-data";
import { speakAssistant } from "@/hooks/use-speech-recognition";
import { formatDate, type VoiceLanguage } from "@/lib/voicecare-data";

const recipients = ["Daughter", "Son", "Caregiver"] as const;
type Recipient = (typeof recipients)[number];

export const Route = createFileRoute("/family")({
  head: () => ({
    meta: [
      { title: "Family updates | VoiceCare" },
      { name: "description", content: "Prepare a simulated family care update with VoiceCare." },
      { property: "og:title", content: "Family updates | VoiceCare" },
      { property: "og:description", content: "Review a simple care update before marking it sent in the demo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FamilyPage,
});

function FamilyPage() {
  const { data, setData } = useCareData();
  const [language, setLanguage] = useState<VoiceLanguage>("en-IN");
  const [command, setCommand] = useState("");
  const [recipient, setRecipient] = useState<Recipient>("Daughter");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [success, setSuccess] = useState("");

  const applyCommand = () => {
    const text = command.toLowerCase();
    if (/son|மகன்|बेटा|కొడుకు/.test(text)) setRecipient("Son");
    else if (/caregiver|carer|செவிலியர்|देखभाल/.test(text)) setRecipient("Caregiver");
    else if (/daughter|மகள்|बेटी|కుమార్తె/.test(text)) setRecipient("Daughter");
  };

  const requestSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccess("");
    setConfirmOpen(true);
  };

  const confirmSend = () => {
    setData((current) => ({
      ...current,
      familyUpdates: [...current.familyUpdates, {
        id: crypto.randomUUID(),
        recipient,
        createdAt: new Date().toISOString(),
      }],
    }));
    setConfirmOpen(false);
    setSuccess(`Update marked as sent to your ${recipient.toLowerCase()} for this demo.`);
    speakAssistant("Update sent successfully.", language);
    setCommand("");
  };

  return (
    <VoiceCareShell>
      <PageIntro
        eyebrow="Family updates"
        title="Keep someone close in the loop."
        description="Say who you want to update, check the recipient, then confirm the demo notification."
      />

      <div className="grid gap-9 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
        <section className="min-w-0 border-t-2 border-brand-mint pt-5" aria-labelledby="send-update-heading">
          <div className="mb-5 flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-brand-mint/25 text-accent-foreground">
              <HeartHandshake aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 id="send-update-heading" className="text-xl font-bold">Prepare a family update</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Try: “Inform my daughter.”</p>
            </div>
          </div>
          <div className="mb-6">
            <VoiceCapture value={command} onChange={setCommand} language={language} onLanguageChange={setLanguage} />
            <Button type="button" variant="outline" onClick={applyCommand} disabled={!command.trim()} className="mt-3 min-h-11">
              Use recognized words
            </Button>
          </div>
          <form onSubmit={requestSend} className="grid max-w-xl gap-5">
            <div>
              <Label htmlFor="family-recipient" className="mb-2 block text-base">Who should receive the update?</Label>
              <Select value={recipient} onValueChange={(value) => {
                if (recipients.includes(value as Recipient)) setRecipient(value as Recipient);
              }}>
                <SelectTrigger id="family-recipient" className="min-h-12 bg-background text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {recipients.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="min-h-12 text-base">Review family update</Button>
          </form>
          {success ? <p role="status" className="mt-4 rounded-md bg-accent px-4 py-3 text-base font-semibold text-accent-foreground">{success}</p> : null}
          <p className="mt-6 border-l-4 border-brand-sun pl-4 text-sm leading-6 text-muted-foreground">
            This demo does not send a real message. It records a local confirmation on this device only.
          </p>
        </section>

        <section className="min-w-0 border-t-2 border-brand-coral pt-5" aria-labelledby="family-history-heading">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 id="family-history-heading" className="text-xl font-bold">Recent updates</h2>
              <p className="mt-1 text-sm text-muted-foreground">Demo activity on this device</p>
            </div>
            <span className="grid size-11 place-items-center rounded-md bg-brand-coral/15 text-brand-coral">
              <BellRing aria-hidden="true" className="size-5" />
            </span>
          </div>
          {data.familyUpdates.length ? (
            <ul className="divide-y divide-border border-y border-border">
              {[...data.familyUpdates].reverse().map((update) => (
                <li key={update.id} className="flex items-start gap-3 py-4">
                  <span className="mt-1 size-3 shrink-0 rounded-full bg-brand-mint" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Update sent to {update.recipient.toLowerCase()}</p>
                    <time dateTime={update.createdAt} className="mt-1 block text-sm text-muted-foreground">
                      {formatDate(update.createdAt.slice(0, 10))}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-y border-border py-8">
              <p className="font-semibold">No updates yet.</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Your demo confirmations will appear here.</p>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Mark this update as sent?"
        description={<p>VoiceCare will record that you sent an update to your <strong className="text-foreground">{recipient.toLowerCase()}</strong>. No real message will be sent.</p>}
        confirmLabel="Confirm update"
        onConfirm={confirmSend}
      />
    </VoiceCareShell>
  );
}