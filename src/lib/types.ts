export type Lang = "fr" | "en";
export type L10n = { fr: string; en: string };

export type Client = {
  id: string;
  name: string;
  shortName: string;
  color: string; // couleur de marque (marque blanche)
  logoText: string; // monogramme affiché tant qu'aucun logo n'est chargé
};

export type QuestionType = "single" | "multiple";

export type Question = {
  id: string;
  label: L10n;
  type: QuestionType;
  options: { id: string; label: L10n }[];
};

export type EventStatus = "draft" | "open" | "live" | "closed";

export type KEvent = {
  id: string;
  slug: string;
  clientId: string;
  title: L10n;
  theme: "general" | "ia";
  date: string; // AAAA-MM-JJ
  venue: string;
  startTime: string; // HH:MM, début des RDV
  meetingsPerPerson: number;
  meetingMinutes: number;
  breakMinutes: number;
  tables: number;
  status: EventStatus;
  questions: Question[];
};

export type ShareSettings = { email: boolean; phone: boolean; linkedin: boolean };

export type Participant = {
  id: string;
  eventId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  linkedin: string;
  role: string;
  company: string;
  sector: string;
  size: string;
  seeking: string[];
  offering: string[];
  answers: Record<string, string[]>;
  checkedIn: boolean;
  checkInAt?: string;
  share: ShareSettings;
  likes: string[];
  passes: string[];
  isDemoUser?: boolean;
  profileDone?: boolean;
  questionnaireDone?: boolean;
};

export type Survey = {
  participantId: string;
  eventId: string;
  rating: number; // 1 à 5
  useful: string; // "oui" | "en-partie" | "non"
  again: boolean;
  comment: string;
};

export type Role = "superadmin" | "client-admin";

export type Meeting = {
  a: string;
  b: string;
  slot: number;
  table: number;
  time: string;
  score: number;
};
