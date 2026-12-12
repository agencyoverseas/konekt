// Données de démonstration : entreprises et personnes FICTIVES, inspirées du tissu économique de Saint-Martin.
// Toute ressemblance avec une entreprise existante serait fortuite.
import { QUESTIONS_GENERAL, QUESTIONS_IA } from "./catalog";
import type { Client, KEvent, Participant, Question } from "./types";

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Co = [name: string, sector: string, size: string, role: string, offering: string[], seeking: string[]];

const COMPANIES: Co[] = [
  ["Lagon Bleu Excursions", "tourisme", "2-9", "Gérante", ["hebergement", "partenaires"], ["marketing", "digital", "clients"]],
  ["Pinel Kayak & Paddle", "tourisme", "2-9", "Fondateur", ["partenaires"], ["clients", "assurance", "marketing"]],
  ["Héritage Caraïbe Tours", "tourisme", "10-49", "Directeur commercial", ["clients", "partenaires"], ["digital", "ia", "recrutement"]],
  ["Anse Rouge Plongée", "nautisme", "2-9", "Moniteur, gérant", ["partenaires"], ["clients", "financement", "assurance"]],
  ["Marina Sandy Ground Services", "nautisme", "10-49", "Responsable d'exploitation", ["logistique", "partenaires"], ["recrutement", "energie", "digital"]],
  ["Voiles d'Oyster Pond", "nautisme", "2-9", "Skipper, gérant", ["hebergement"], ["marketing", "financement", "fournisseurs"]],
  ["Hôtel Les Flamboyants", "hotellerie", "10-49", "Directrice", ["hebergement", "clients"], ["recrutement", "ia", "travaux", "energie"]],
  ["Villa Saline Résidences", "hotellerie", "2-9", "Gérant", ["hebergement"], ["marketing", "travaux", "assurance"]],
  ["Le Comptoir de Grand-Case", "hotellerie", "10-49", "Chef, associé", ["clients", "partenaires"], ["fournisseurs", "recrutement", "digital"]],
  ["Saveurs du Boulevard", "hotellerie", "2-9", "Gérante", ["partenaires"], ["fournisseurs", "marketing", "financement"]],
  ["Ti Kaz Créole Traiteur", "hotellerie", "2-9", "Fondatrice", ["clients", "fournisseurs"], ["clients", "locaux", "marketing"]],
  ["Caraïbes Littoral BTP", "btp", "50+", "Directeur de travaux", ["travaux", "recrutement"], ["fournisseurs", "logistique", "financement"]],
  ["Hurricane-Proof Menuiseries", "btp", "10-49", "Gérant", ["travaux", "fournisseurs"], ["clients", "recrutement", "logistique"]],
  ["Béton des Îles du Nord", "btp", "10-49", "Responsable commercial", ["fournisseurs", "logistique"], ["clients", "energie", "ia"]],
  ["Toits & Charpentes SXM", "btp", "2-9", "Artisan, gérant", ["travaux"], ["clients", "fournisseurs", "assurance"]],
  ["Électricité Concordia", "btp", "10-49", "Co-gérant", ["travaux", "energie"], ["recrutement", "clients", "formation"]],
  ["Bureau d'Études Mont Vernon", "btp", "2-9", "Ingénieure structure", ["conseil", "travaux"], ["clients", "digital", "partenaires"]],
  ["Hope Estate Distribution", "commerce", "50+", "Directeur des achats", ["clients", "logistique"], ["fournisseurs", "ia", "recrutement"]],
  ["Boutique Rue de la République", "commerce", "2-9", "Gérante", ["partenaires"], ["digital", "marketing", "fournisseurs"]],
  ["Marché des Alizés", "commerce", "10-49", "Responsable magasin", ["clients"], ["fournisseurs", "logistique", "digital"]],
  ["Optique Galisbay", "commerce", "2-9", "Opticien, gérant", ["partenaires"], ["marketing", "digital", "locaux"]],
  ["Island Electro Store", "commerce", "10-49", "Gérant", ["fournisseurs"], ["marketing", "ia", "logistique"]],
  ["Caribbean Wine Cellar", "commerce", "2-9", "Fondateur", ["fournisseurs", "partenaires"], ["clients", "logistique", "marketing"]],
  ["Marigot Data Lab", "numerique", "2-9", "CEO", ["ia", "digital", "formation"], ["clients", "financement", "partenaires"]],
  ["Nord Web Studio", "numerique", "2-9", "Directeur créatif", ["digital", "marketing"], ["clients", "partenaires"]],
  ["CyberSafe Antilles", "numerique", "10-49", "Responsable sécurité", ["digital", "conseil", "formation"], ["clients", "recrutement"]],
  ["Alizé Cloud Services", "numerique", "10-49", "Directrice commerciale", ["digital", "ia"], ["clients", "partenaires", "locaux"]],
  ["Pixel Lagoon Agency", "numerique", "2-9", "Fondatrice", ["marketing", "digital"], ["clients", "ia", "financement"]],
  ["Automate Caraïbes", "numerique", "1", "Consultant IA", ["ia", "formation", "conseil"], ["clients", "partenaires"]],
  ["Réseau Fibre Îles du Nord", "numerique", "50+", "Responsable entreprises", ["digital", "fournisseurs"], ["clients", "partenaires", "travaux"]],
  ["AppSoualiga", "numerique", "2-9", "CTO", ["digital", "ia"], ["clients", "financement", "recrutement"]],
  ["Cabinet Comptable Baie Nettlé", "services", "10-49", "Expert-comptable", ["conseil", "financement"], ["clients", "ia", "digital"]],
  ["Juris Caraïbes Avocats", "services", "2-9", "Avocate associée", ["conseil"], ["clients", "digital", "partenaires"]],
  ["Intérim Sun Emploi", "services", "10-49", "Directrice d'agence", ["recrutement", "formation"], ["clients", "digital"]],
  ["Clean Island Services", "services", "10-49", "Gérant", ["partenaires", "fournisseurs"], ["clients", "recrutement", "assurance"]],
  ["Imprimerie du Port", "services", "2-9", "Gérant", ["marketing", "fournisseurs"], ["clients", "digital", "energie"]],
  ["Sécurité Gardiennage Nord", "services", "10-49", "Directeur", ["partenaires"], ["clients", "recrutement", "formation"]],
  ["Transit Galisbay Logistique", "transport", "10-49", "Directeur des opérations", ["logistique"], ["clients", "digital", "ia"]],
  ["Express Coursier SXM", "transport", "2-9", "Fondateur", ["logistique"], ["clients", "financement", "partenaires"]],
  ["Navette Aéroport Espérance", "transport", "2-9", "Gérant", ["partenaires", "clients"], ["marketing", "assurance", "financement"]],
  ["Caribbean Freight Partners", "transport", "50+", "Responsable grands comptes", ["logistique", "fournisseurs"], ["clients", "partenaires", "ia"]],
  ["Agence Immobilière Concordia", "immobilier", "2-9", "Agente immobilière", ["locaux", "hebergement"], ["clients", "marketing", "digital"]],
  ["Foncière Baie Orientale", "immobilier", "10-49", "Directeur du patrimoine", ["locaux", "financement"], ["travaux", "energie", "partenaires"]],
  ["Syndic Les Terres Basses", "immobilier", "2-9", "Gestionnaire", ["partenaires"], ["travaux", "assurance", "digital"]],
  ["SolarÎle Énergie", "energie", "10-49", "Directeur commercial", ["energie", "travaux"], ["clients", "financement", "partenaires"]],
  ["Eau Pure Dessalement", "energie", "10-49", "Ingénieure process", ["energie", "fournisseurs"], ["clients", "partenaires", "formation"]],
  ["Recycl'Îles", "energie", "2-9", "Fondatrice", ["energie", "partenaires"], ["financement", "clients", "logistique"]],
  ["Clinique Dentaire des Salines", "sante", "10-49", "Chirurgien-dentiste", ["clients"], ["recrutement", "digital", "locaux"]],
  ["Spa Coralita", "sante", "2-9", "Gérante", ["hebergement", "partenaires"], ["clients", "marketing", "fournisseurs"]],
  ["Pharmacie de Quartier d'Orléans", "sante", "2-9", "Pharmacien titulaire", ["partenaires"], ["logistique", "digital", "recrutement"]],
  ["Banque Caraïbe Entreprises", "finance", "50+", "Chargée d'affaires pros", ["financement", "conseil"], ["clients", "partenaires"]],
  ["Assurances Îles du Nord", "finance", "10-49", "Agent général", ["assurance", "conseil"], ["clients", "digital"]],
  ["Micro-Crédit Solidaire SXM", "finance", "2-9", "Responsable d'antenne", ["financement", "formation"], ["clients", "partenaires"]],
  ["Formations Pro Antilles", "formation", "10-49", "Directrice pédagogique", ["formation", "recrutement"], ["clients", "ia", "locaux"]],
  ["Langues & Accueil Caraïbe", "formation", "2-9", "Formatrice, gérante", ["formation"], ["clients", "partenaires", "marketing"]],
];

const FIRST_F = ["Marie", "Sandrine", "Nadia", "Leïla", "Claire", "Mélissa", "Aïcha", "Stéphanie", "Camille", "Vanessa", "Shanice", "Inès", "Gwladys", "Kimberly", "Nathalie", "Sophie", "Daniella", "Annabelle", "Lucie", "Tatiana", "Émilie", "Océane", "Kelly", "Priscilla", "Jessica", "Maëva", "Audrey", "Naomi"];
const FIRST_M = ["Kevin", "Jordan", "Thomas", "Steeve", "Ronald", "Fabrice", "Julien", "Dwayne", "Rudy", "Olivier", "Marc", "Romain", "Patrick", "Laurent", "Jeffrey", "Cédric", "Hugo", "Wesley", "Franck", "Yannick", "Ricardo", "Benoît", "Damien", "Alexandre", "Gilles", "Christopher", "Sébastien"];
const FEMININE = /\b(Gérante|Directrice|Fondatrice|Ingénieure|Avocate|Agente|Chargée|Formatrice|Pharmacienne)\b/;
const MASCULINE = /\b(Gérant|Directeur|Fondateur|Moniteur|Opticien|Pharmacien|Artisan|Chef|Consultant|Agent|Chirurgien-dentiste|Skipper|Co-gérant)\b/;
const LAST = ["Fleming", "Richardson", "Gumbs", "Hodge", "Arrindell", "Petit", "Lake", "Baly", "Carti", "Bryson", "Duzant", "Wathey", "Lambert", "Connor", "Romney", "Ellis", "Hughes", "Martin", "Brooks", "Daniel", "Louisy", "Peterson", "Moreau", "James", "Roy", "Hazel", "Fortuné", "Leblanc", "Halley", "Javois", "Dormoy", "Chance", "Gibbs", "Rogers", "Boirard", "Lewis", "Laborde", "Bertrand", "Hanson", "Celestine", "Vialenc", "Marlin", "Philips", "Laville", "Beauperthuy", "Hyman", "Gourdin", "Paines", "Illidge", "Guion", "Rey", "Mussington", "Tackling", "Vanterpool", "Gerard"];

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");

function pick<T>(r: () => number, arr: T[]): T {
  return arr[Math.floor(r() * arr.length)];
}

function answersFor(r: () => number, qs: Question[], sector: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const q of qs) {
    if (q.type === "single") {
      let v = pick(r, q.options).id;
      if (q.id === "ia-role") v = sector === "numerique" ? (r() < 0.8 ? "fournir" : "deux") : r() < 0.8 ? "equiper" : "deux";
      if (q.id === "ia-niveau" && sector === "numerique") v = r() < 0.7 ? "production" : "tests";
      out[q.id] = [v];
    } else {
      const chosen = q.options.filter(() => r() < 0.42).map((x) => x.id);
      if (q.id === "g-clientele" && ["tourisme", "hotellerie", "nautisme"].includes(sector) && !chosen.includes("touristes")) chosen.push("touristes");
      if (q.id === "g-zone" && !chosen.includes("fr") && r() < 0.8) chosen.push("fr");
      out[q.id] = chosen.length ? chosen : [q.options[0].id];
    }
  }
  return out;
}

export const DEMO_CLIENTS: Client[] = [
  { id: "cci-sxm", name: "CCI de Saint-Martin", shortName: "CCI Saint-Martin", color: "#0B5CAD", logoText: "CCI" },
  { id: "nexusai", name: "NexusAI Agency", shortName: "NexusAI", color: "#111111", logoText: "NX" },
];

export const DEMO_EVENTS: KEvent[] = [
  {
    id: "evt-rencontres",
    slug: "rencontres-affaires-2026",
    clientId: "cci-sxm",
    title: { fr: "Rencontres d'affaires de Saint-Martin", en: "Saint-Martin Business Meetings" },
    theme: "general",
    date: "2026-12-17",
    venue: "Marigot, salle des fêtes",
    startTime: "14:00",
    meetingsPerPerson: 6,
    meetingMinutes: 12,
    breakMinutes: 3,
    tables: 24,
    status: "live",
    questions: QUESTIONS_GENERAL,
  },
  {
    id: "evt-ia",
    slug: "ia-numerique-2027",
    clientId: "cci-sxm",
    title: { fr: "IA & numérique : speed meeting", en: "AI & digital: speed meeting" },
    theme: "ia",
    date: "2027-01-21",
    venue: "Hope Estate, espace entreprises",
    startTime: "17:30",
    meetingsPerPerson: 5,
    meetingMinutes: 10,
    breakMinutes: 2,
    tables: 18,
    status: "open",
    questions: QUESTIONS_IA,
  },
];

function buildPeople(eventId: string, qs: Question[], indexes: number[], seed: number, checkInRatio: number): Participant[] {
  const r = rng(seed);
  return indexes.map((i, k) => {
    const [company, sector, size, role, offering, seeking] = COMPANIES[i];
    // Prénom accordé au poste (« Gérante » -> prénom féminin), noms répartis sans doublon.
    const pool = FEMININE.test(role) ? FIRST_F : MASCULINE.test(role) ? FIRST_M : i % 2 ? FIRST_F : FIRST_M;
    const firstName = pool[(i * 5 + seed) % pool.length];
    const lastName = LAST[(i * 13 + seed * 3) % LAST.length];
    const domain = slugify(company).replace(/\./g, "") + ".example";
    const checkedIn = r() < checkInRatio;
    return {
      id: `${eventId}-p${String(k + 1).padStart(2, "0")}`,
      eventId,
      firstName,
      lastName,
      email: `${slugify(firstName)}@${domain}`,
      phone: `+590 690 ${String(10 + Math.floor(r() * 89))} ${String(10 + Math.floor(r() * 89))} ${String(10 + Math.floor(r() * 89))}`,
      linkedin: `linkedin.com/in/${slugify(firstName)}-${slugify(lastName)}`,
      role,
      company,
      sector,
      size,
      seeking,
      offering,
      answers: answersFor(r, qs, sector),
      checkedIn,
      checkInAt: checkedIn ? `13:${String(15 + Math.floor(r() * 44)).padStart(2, "0")}` : undefined,
      share: { email: true, phone: r() < 0.6, linkedin: r() < 0.8 },
      likes: [],
      passes: [],
      profileDone: true,
      questionnaireDone: true,
    };
  });
}

const allIdx = COMPANIES.map((_, i) => i);
// Événement général : 48 entreprises. Événement IA : 34 entreprises, tous les acteurs du numérique + des utilisateurs.
const generalIdx = allIdx.filter((i) => i % 8 !== 7).slice(0, 48);
const iaIdx = allIdx.filter((i) => COMPANIES[i][1] === "numerique" || i % 2 === 0).slice(0, 34);

export const DEMO_PARTICIPANTS: Participant[] = [
  ...buildPeople("evt-rencontres", QUESTIONS_GENERAL, generalIdx, 17, 0.72),
  ...buildPeople("evt-ia", QUESTIONS_IA, iaIdx, 29, 0),
];

export const DEMO_COMPANY_COUNT = COMPANIES.length;
