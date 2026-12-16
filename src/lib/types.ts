export type Lang = "fr" | "en";
export type L10n = { fr: string; en: string };

export type Client = {
  id: string;
  name: string;
  shortName: string;
  color: string; // couleur de marque (marque blanche)
  logoText: string; // monogramme affiché tant qu'aucun logo n'est chargé
  contactEmail?: string; // contact organisateur affiché dans « Aide / infos pratiques »
  contactPhone?: string; // format international, ex. +590 590 00 00 00
};

export type QuestionType = "single" | "multiple";

export type Question = {
  id: string;
  themeId?: string; // thème auquel appartient la question (événements multi-thèmes)
  label: L10n;
  type: QuestionType;
  options: { id: string; label: L10n }[];
};

export type EventStatus = "draft" | "open" | "live" | "closed";
export type EventFormat = "one-to-one" | "tables";

export type KEvent = {
  id: string;
  slug: string;
  clientId: string;
  title: L10n;
  themeIds: string[]; // un ou plusieurs thèmes de la bibliothèque ; un thème = une zone de tables
  format: EventFormat;
  tableSize: number; // tables de groupe : 4 à 8 personnes
  rounds: number; // tables de groupe : 1 à 6 tours, l'algo recompose les tables à chaque tour
  roundMinutes: number;
  currentRound: number; // tour en cours pendant l'événement (0 = pas commencé)
  date: string; // AAAA-MM-JJ
  venue: string;
  startTime: string; // HH:MM, début des RDV
  meetingsPerPerson: number;
  meetingMinutes: number;
  breakMinutes: number;
  tables: number;
  status: EventStatus;
  questions: Question[]; // copie des questions des thèmes choisis
  plan?: TablePlan; // plan de tables figé (préparé avant, ajusté par l'admin) ; absent = calculé à la volée
};

/*
  Thème = un modèle réutilisable : questionnaire + besoins/offres proposés + secteurs visés.
  ownerClientId null = modèle NexusAI (géré par le super-admin). Sinon : copie propre à un client (ex. CCI).
*/
export type Theme = {
  id: string;
  name: L10n;
  description: L10n;
  ownerClientId: string | null;
  sourceId?: string; // modèle d'origine quand c'est une copie
  sectors: string[];
  needs: string[];
  questions: Question[];
};

/** Plan de tables d'un tour : chaque table a une zone (thème) et ses membres. */
export type SeatTable = { table: number; zone: string; members: string[] };
export type TablePlan = SeatTable[][]; // [tour][table]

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
  themeId: string; // thème choisi par le participant (zone de tables)
  registeredAt: string; // AAAA-MM-JJ
  seeking: string[];
  offering: string[];
  answers: Record<string, string[]>;
  checkedIn: boolean;
  checkInAt?: string;
  share: ShareSettings;
  likes: string[];
  passes: string[];
  matchedAt?: Record<string, string>; // autreId -> heure HH:MM du like mutuel
  isDemoUser?: boolean;
  photo?: string; // photo facultative (data URL redimensionnée), initiales sinon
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

/** Annonce de l'organisateur, écrite dans l'admin et affichée dans l'appli participant. */
export type Announcement = { id: string; eventId: string; text: string; at: string; date: string };

/** Échange de contacts par scan de badge : immédiat, chacun voit ce que l'autre a choisi de partager. */
export type Exchange = { a: string; b: string; eventId: string; at: string };
