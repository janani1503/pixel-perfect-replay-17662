export type VoiceLanguage = "en-IN" | "ta-IN" | "hi-IN" | "te-IN";

export const voiceLanguages: ReadonlyArray<{ value: VoiceLanguage; label: string }> = [
  { value: "en-IN", label: "English · India" },
  { value: "ta-IN", label: "தமிழ் · Tamil" },
  { value: "hi-IN", label: "हिन्दी · Hindi" },
  { value: "te-IN", label: "తెలుగు · Telugu" },
];

export interface MedicineReminder {
  id: string;
  medicine: string;
  time: string;
  createdAt: string;
}

export interface SymptomEntry {
  id: string;
  description: string;
  duration: string;
  createdAt: string;
}

export interface DoctorAppointment {
  id: string;
  clinic: string;
  date: string;
  createdAt: string;
}

export interface FamilyUpdate {
  id: string;
  recipient: string;
  createdAt: string;
}

export interface VoiceCareData {
  reminders: MedicineReminder[];
  symptoms: SymptomEntry[];
  appointments: DoctorAppointment[];
  familyUpdates: FamilyUpdate[];
}

export type VoiceIntentPath = "/medicines" | "/symptoms" | "/appointments" | "/family";

const STORAGE_KEY = "voicecare-demo-v1";

export function emptyVoiceCareData(): VoiceCareData {
  return { reminders: [], symptoms: [], appointments: [], familyUpdates: [] };
}

export function readVoiceCareData(): VoiceCareData {
  if (typeof window === "undefined") return emptyVoiceCareData();

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return emptyVoiceCareData();
    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null) return emptyVoiceCareData();

    const data = parsed as Partial<VoiceCareData>;
    return {
      reminders: Array.isArray(data.reminders) ? data.reminders : [],
      symptoms: Array.isArray(data.symptoms) ? data.symptoms : [],
      appointments: Array.isArray(data.appointments) ? data.appointments : [],
      familyUpdates: Array.isArray(data.familyUpdates) ? data.familyUpdates : [],
    };
  } catch {
    return emptyVoiceCareData();
  }
}

export function writeVoiceCareData(data: VoiceCareData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // The app remains usable for this visit when browser storage is unavailable.
  }
}

export function parseReminderCommand(command: string): { medicine: string; time: string | null } {
  const timeMatch = /(?:\bat\s*)?(\d{1,2})(?::([0-5]\d))?\s*(a\.?m\.?|p\.?m\.?)\b/i.exec(command);
  let time: string | null = null;

  if (timeMatch) {
    const rawHour = Number(timeMatch[1]);
    const minute = timeMatch[2] ?? "00";
    const meridiem = (timeMatch[3] ?? "").toLowerCase().startsWith("p") ? "pm" : "am";
    if (rawHour >= 1 && rawHour <= 12) {
      const hour = meridiem === "pm" ? (rawHour % 12) + 12 : rawHour % 12;
      time = `${String(hour).padStart(2, "0")}:${minute}`;
    }
  }

  const withoutTime = timeMatch ? command.replace(timeMatch[0], " ") : command;
  const medicine = withoutTime
    .replace(/^\s*(?:please\s*)?(?:remind me to|remind me|set (?:a )?reminder to|remind)\s*/i, "")
    .replace(/^\s*(?:to\s+)?take\s+/i, "")
    .replace(/\b(?:every day|daily|please|tonight|today)\b/gi, " ")
    .replace(/[,.!?]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return { medicine, time };
}

export function parseSymptomDuration(command: string): string {
  const match = /\b(\d+|one|two|three|four|five)\s*(days?|naal|din|roju|రోజు|நாள்|दिन)\b/i.exec(command);
  if (!match) return "Not specified";

  const numberWords: Record<string, string> = {
    one: "1",
    two: "2",
    three: "3",
    four: "4",
    five: "5",
  };
  const rawCount = (match[1] ?? "").toLowerCase();
  const count = numberWords[rawCount] ?? rawCount;
  return `${count} ${count === "1" ? "day" : "days"}`;
}

export function detectVoiceIntent(command: string): VoiceIntentPath | null {
  const text = command.toLowerCase();
  if (/daughter|son|family|update|மகள்|மகன்|बेटी|बेटा|కుమార్తె|కొడుకు/.test(text)) return "/family";
  if (/fever|headache|pain|symptom|சளி|காய்ச்சல்|தலைவலி|बुखार|दर्द|ज्वर|నొప్పి|జ్వరం/.test(text)) {
    return "/symptoms";
  }
  if (/appointment|doctor|clinic|book pannu|book karo|doctor appointment|naalaiku doctor|kal doctor/.test(text)) {
    return "/appointments";
  }
  if (/medicine|medication|tablet|pill|remind|marunthu|marundhu|மருந்து|दवाई|दवा|మందు/.test(text)) {
    return "/medicines";
  }
  return null;
}

export function getLocalDateString(daysFromToday = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDate(date: string): string {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}

export function formatTime(time: string): string {
  const [hoursPart, minutesPart] = time.split(":");
  const hours = Number(hoursPart);
  if (!Number.isFinite(hours) || minutesPart === undefined) return time;
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${String(hours % 12 || 12)}:${minutesPart} ${suffix}`;
}