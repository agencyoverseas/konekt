// Données de démonstration : entreprises et personnes FICTIVES, inspirées du tissu économique de Saint-Martin.
// Toute ressemblance avec une entreprise existante serait fortuite.
import { THEME_TEMPLATES, questionsOf, themeForSector } from "./themes";
import type { Client, KEvent, Participant, Question, Theme } from "./types";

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
  // Deuxième vague (redesign, 120 participants)
  ["Baie Longue Beach Club", "tourisme", "10-49", "Directrice", ["hebergement", "clients"], ["recrutement", "marketing", "fournisseurs"]],
  ["Îlet Pinel Ferry", "tourisme", "2-9", "Gérant", ["partenaires", "clients"], ["marketing", "assurance", "digital"]],
  ["Loterie Farm Aventures", "tourisme", "10-49", "Fondatrice", ["partenaires", "hebergement"], ["clients", "marketing", "recrutement"]],
  ["Friar's Bay Jet Ski", "nautisme", "2-9", "Gérant", ["partenaires"], ["clients", "assurance", "financement"]],
  ["Caribbean Yacht Charter SXM", "nautisme", "10-49", "Directeur commercial", ["hebergement", "partenaires"], ["clients", "digital", "logistique"]],
  ["Résidence Les Hauts de Marigot", "hotellerie", "10-49", "Directrice", ["hebergement"], ["travaux", "energie", "recrutement"]],
  ["Grand-Case Beach Hôtel", "hotellerie", "50+", "Directeur général", ["hebergement", "clients"], ["fournisseurs", "ia", "travaux", "recrutement"]],
  ["La Cuisine de Concordia", "hotellerie", "2-9", "Cheffe, gérante", ["clients"], ["fournisseurs", "locaux", "financement"]],
  ["Boulangerie Sandy Ground", "hotellerie", "2-9", "Artisan, gérant", ["fournisseurs"], ["locaux", "energie", "recrutement"]],
  ["Gîtes de Colombier", "hotellerie", "1", "Propriétaire", ["hebergement"], ["marketing", "digital", "clients"]],
  ["Maçonnerie Saint-James", "btp", "10-49", "Gérant", ["travaux"], ["clients", "recrutement", "financement"]],
  ["Plomberie Quartier d'Orléans", "btp", "2-9", "Artisan, gérant", ["travaux"], ["clients", "fournisseurs", "assurance"]],
  ["Négoce Matériaux Galisbay", "btp", "50+", "Directrice commerciale", ["fournisseurs", "logistique"], ["clients", "digital", "partenaires"]],
  ["Architectes des Îles Associés", "btp", "2-9", "Architecte associée", ["conseil", "travaux"], ["clients", "partenaires", "digital"]],
  ["Climatisation Tropicale SXM", "btp", "10-49", "Directeur technique", ["travaux", "energie"], ["clients", "recrutement", "formation"]],
  ["Vitrages Anticycloniques Nord", "btp", "2-9", "Fondateur", ["travaux", "fournisseurs"], ["clients", "financement", "logistique"]],
  ["Géomètres Experts Caraïbes", "btp", "2-9", "Géomètre-expert", ["conseil"], ["clients", "partenaires"]],
  ["Peintures & Façades Marigot", "btp", "2-9", "Gérante", ["travaux"], ["clients", "fournisseurs", "recrutement"]],
  ["Ascenseurs Antilles Services", "btp", "10-49", "Responsable d'agence", ["travaux", "fournisseurs"], ["clients", "recrutement"]],
  ["SXM Code Factory", "numerique", "2-9", "Fondateur", ["digital", "ia"], ["clients", "recrutement", "financement"]],
  ["Caraïbes Drone Vision", "numerique", "1", "Télépilote, gérant", ["marketing", "digital"], ["clients", "partenaires", "assurance"]],
  ["Island Print & Web", "numerique", "2-9", "Gérante", ["digital", "marketing"], ["clients", "fournisseurs"]],
  ["Teleport Data Center", "numerique", "10-49", "Directeur technique", ["digital", "fournisseurs"], ["clients", "energie", "partenaires"]],
  ["Formation Digitale Nord", "numerique", "2-9", "Formatrice, gérante", ["formation", "ia"], ["clients", "financement"]],
  ["Épicerie Fine du Port", "commerce", "2-9", "Gérante", ["partenaires"], ["fournisseurs", "logistique", "marketing"]],
  ["Grossiste Boissons Caraïbes", "commerce", "10-49", "Directeur commercial", ["fournisseurs", "logistique"], ["clients", "digital", "recrutement"]],
  ["Concept Store Marigot", "commerce", "2-9", "Fondatrice", ["partenaires"], ["fournisseurs", "marketing", "digital"]],
  ["Auto Pièces Bellevue", "commerce", "10-49", "Gérant", ["fournisseurs"], ["logistique", "marketing", "recrutement"]],
  ["Mobilier Créole Design", "commerce", "2-9", "Gérant", ["fournisseurs"], ["clients", "logistique", "locaux"]],
  ["Vent d'Est Éolien", "energie", "2-9", "Ingénieur, fondateur", ["energie"], ["financement", "partenaires", "clients"]],
  ["Compost Caraïbes", "energie", "2-9", "Fondatrice", ["energie", "partenaires"], ["clients", "financement", "logistique"]],
  ["Bornes Électriques Îles du Nord", "energie", "2-9", "Gérant", ["energie", "travaux"], ["clients", "partenaires", "financement"]],
  ["Expertise Comptable Hope Estate", "services", "10-49", "Expert-comptable", ["conseil", "financement"], ["clients", "digital"]],
  ["Agence Com' Soualiga", "services", "2-9", "Directrice de clientèle", ["marketing", "digital"], ["clients", "partenaires"]],
  ["Traduction Pro Caraïbes", "services", "1", "Traductrice", ["conseil", "formation"], ["clients", "partenaires"]],
  ["Taxi Collectif Marigot", "transport", "2-9", "Gérant", ["logistique", "partenaires"], ["clients", "assurance", "digital"]],
  ["Kiné & Sport Baie Nettlé", "sante", "2-9", "Kinésithérapeute", ["clients"], ["locaux", "marketing", "digital"]],
  ["Crèche Les P'tits Flamboyants", "formation", "10-49", "Directrice", ["partenaires"], ["recrutement", "locaux", "financement"]],
];

const FIRST_F = ["Marie", "Sandrine", "Nadia", "Leïla", "Claire", "Mélissa", "Aïcha", "Stéphanie", "Camille", "Vanessa", "Shanice", "Inès", "Gwladys", "Kimberly", "Nathalie", "Sophie", "Daniella", "Annabelle", "Lucie", "Tatiana", "Émilie", "Océane", "Kelly", "Priscilla", "Jessica", "Maëva", "Audrey", "Naomi"];
const FIRST_M = ["Kevin", "Jordan", "Thomas", "Steeve", "Ronald", "Fabrice", "Julien", "Dwayne", "Rudy", "Olivier", "Marc", "Romain", "Patrick", "Laurent", "Jeffrey", "Cédric", "Hugo", "Wesley", "Franck", "Yannick", "Ricardo", "Benoît", "Damien", "Alexandre", "Gilles", "Christopher", "Sébastien"];
const FEMININE = /\b(Gérante|Directrice|Fondatrice|Ingénieure|Avocate|Agente|Chargée|Formatrice|Pharmacienne|Cheffe|Architecte associée|Traductrice|Propriétaire)\b/;
const MASCULINE = /\b(Gérant|Directeur|Fondateur|Moniteur|Opticien|Pharmacien|Artisan|Chef|Consultant|Agent|Chirurgien-dentiste|Skipper|Co-gérant|Ingénieur|Télépilote|Géomètre-expert)\b/;
const LAST = ["Fleming", "Richardson", "Gumbs", "Hodge", "Arrindell", "Petit", "Lake", "Baly", "Carti", "Bryson", "Duzant", "Wathey", "Lambert", "Connor", "Romney", "Ellis", "Hughes", "Martin", "Brooks", "Daniel", "Louisy", "Peterson", "Moreau", "James", "Roy", "Hazel", "Fortuné", "Leblanc", "Halley", "Javois", "Dormoy", "Chance", "Gibbs", "Rogers", "Boirard", "Lewis", "Laborde", "Bertrand", "Hanson", "Celestine", "Vialenc", "Marlin", "Philips", "Laville", "Beauperthuy", "Hyman", "Gourdin", "Paines", "Illidge", "Guion", "Rey", "Mussington", "Tackling", "Vanterpool", "Gerard"];
// Deuxième représentant des entreprises de 10 salariés et plus.
const SECOND_ROLE = { f: ["Responsable commerciale", "Chargée de projets", "Responsable marketing", "Assistante de direction"], m: ["Responsable commercial", "Chargé de projets", "Responsable marketing", "Adjoint de direction"] };

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");

function pick<T>(r: () => number, arr: T[]): T {
  return arr[Math.floor(r() * arr.length)];
}

/** Réponses plausibles aux questions du thème choisi (et seulement celles-là). */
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
  { id: "cci-sxm", name: "CCI de Saint-Martin", shortName: "CCI Saint-Martin", color: "#0B5CAD", logoText: "CCI", contactEmail: "evenements@cci-sxm.example", contactPhone: "+590 590 00 00 00" },
  { id: "nexusai", name: "NexusAI Agency", shortName: "NexusAI", color: "#0F3D2E", logoText: "NX" },
];

// Copie CCI d'un modèle : montre la bibliothèque qui s'enrichit (le modèle NexusAI reste intact).
const CCI_BTP: Theme = {
  ...structuredClone(THEME_TEMPLATES.find((t) => t.id === "th-btp")!),
  id: "th-btp-cci",
  name: { fr: "BTP, forum CCI 2027", en: "Construction, CCI forum 2027" },
  ownerClientId: "cci-sxm",
  sourceId: "th-btp",
};
CCI_BTP.questions = CCI_BTP.questions.map((q) => ({ ...q, id: q.id.replace("btp-", "btpc-"), themeId: CCI_BTP.id }));

export const DEMO_THEMES: Theme[] = [...THEME_TEMPLATES, CCI_BTP];

const MAIN_THEMES = ["th-general", "th-tourisme", "th-btp", "th-numerique", "th-commerce"];

export const DEMO_EVENTS: KEvent[] = [
  {
    id: "evt-rencontres",
    slug: "rencontres-affaires-2026",
    clientId: "cci-sxm",
    title: { fr: "Rencontres d'affaires de Saint-Martin", en: "Saint-Martin Business Meetings" },
    themeIds: MAIN_THEMES,
    format: "tables",
    tableSize: 5,
    rounds: 4,
    roundMinutes: 20,
    currentRound: 1,
    date: "2026-12-17",
    venue: "Marigot, salle des fêtes",
    startTime: "14:00",
    meetingsPerPerson: 6,
    meetingMinutes: 12,
    breakMinutes: 3,
    tables: 24,
    status: "live",
    questions: questionsOf(MAIN_THEMES, DEMO_THEMES),
  },
  {
    id: "evt-ia",
    slug: "ia-numerique-2027",
    clientId: "cci-sxm",
    title: { fr: "IA & numérique : speed meeting", en: "AI & digital: speed meeting" },
    themeIds: ["th-numerique"],
    format: "one-to-one",
    tableSize: 5,
    rounds: 3,
    roundMinutes: 20,
    currentRound: 0,
    date: "2027-01-21",
    venue: "Hope Estate, espace entreprises",
    startTime: "17:30",
    meetingsPerPerson: 5,
    meetingMinutes: 10,
    breakMinutes: 2,
    tables: 18,
    status: "open",
    questions: questionsOf(["th-numerique"], DEMO_THEMES),
  },
  {
    id: "evt-btp",
    slug: "forum-btp-2027",
    clientId: "cci-sxm",
    title: { fr: "Forum BTP & reconstruction", en: "Construction & rebuilding forum" },
    themeIds: ["th-btp-cci"],
    format: "tables",
    tableSize: 6,
    rounds: 3,
    roundMinutes: 25,
    currentRound: 0,
    date: "2027-03-11",
    venue: "Galisbay, port de commerce",
    startTime: "09:00",
    meetingsPerPerson: 6,
    meetingMinutes: 10,
    breakMinutes: 3,
    tables: 20,
    status: "draft",
    questions: questionsOf(["th-btp-cci"], DEMO_THEMES),
  },
  // Événement passé : donne un historique et un carnet de contacts à l'espace perso de démo.
  {
    id: "evt-matinale",
    slug: "matinale-export-2026",
    clientId: "cci-sxm",
    title: { fr: "Matinale export Caraïbes", en: "Caribbean export breakfast" },
    themeIds: ["th-general"],
    format: "one-to-one",
    tableSize: 5,
    rounds: 3,
    roundMinutes: 20,
    currentRound: 0,
    date: "2026-10-15",
    venue: "Marigot, CCI de Saint-Martin",
    startTime: "08:30",
    meetingsPerPerson: 4,
    meetingMinutes: 10,
    breakMinutes: 2,
    tables: 12,
    status: "closed",
    questions: questionsOf(["th-general"], DEMO_THEMES),
  },
];

type Spec = { i: number; second?: boolean };

function buildPeople(event: KEvent, specs: Spec[], seed: number, checkInRatio: number, regWindowDays: number): Participant[] {
  const r = rng(seed);
  let fc = 0;
  let mc = 0;
  const eventDay = new Date(event.date + "T12:00:00Z").getTime();
  return specs.map(({ i, second }, k) => {
    const [company, sector, size, baseRole, offering, seeking] = COMPANIES[i];
    // Prénom accordé au poste (« Gérante » -> prénom féminin), noms répartis sans doublon proche.
    let fem: boolean;
    let role = baseRole;
    if (second) {
      fem = (i + k) % 2 === 0;
      role = SECOND_ROLE[fem ? "f" : "m"][(i + k) % 4];
    } else fem = FEMININE.test(baseRole) ? true : MASCULINE.test(baseRole) ? false : i % 2 === 1;
    const firstName = fem ? FIRST_F[(fc++ * 11 + seed) % FIRST_F.length] : FIRST_M[(mc++ * 5 + seed) % FIRST_M.length];
    const lastName = LAST[(k * 13 + seed * 3 + Math.floor(k / LAST.length) * 7) % LAST.length];
    const domain = slugify(company).replace(/\./g, "") + ".example";
    const checkedIn = r() < checkInRatio;
    const themeId = themeForSector(sector, event.themeIds, DEMO_THEMES);
    const qs = event.questions.filter((q) => q.themeId === themeId);
    // Inscriptions : plus nombreuses à l'approche de l'événement (courbe « Avant »).
    const daysBefore = Math.floor(regWindowDays * r() ** 1.8) + 1;
    const registeredAt = new Date(eventDay - daysBefore * 864e5).toISOString().slice(0, 10);
    // Arrivées entre 13 h 05 et 14 h 20, pic vers 13 h 45 (courbe « Jour J »).
    const arr = 5 + Math.round(75 * Math.min(1, Math.max(0, (r() + r() + r()) / 3)));
    const checkInAt = `${13 + Math.floor(arr / 60)}:${String(arr % 60).padStart(2, "0")}`;
    return {
      id: `${event.id}-p${String(k + 1).padStart(3, "0")}`,
      eventId: event.id,
      firstName,
      lastName,
      email: `${slugify(firstName)}@${domain}`,
      phone: `+590 690 ${String(10 + Math.floor(r() * 89))} ${String(10 + Math.floor(r() * 89))} ${String(10 + Math.floor(r() * 89))}`,
      linkedin: `linkedin.com/in/${slugify(firstName)}-${slugify(lastName)}`,
      role,
      company,
      sector,
      size,
      themeId,
      registeredAt,
      seeking,
      offering,
      answers: answersFor(r, qs, sector),
      checkedIn,
      checkInAt: checkedIn ? checkInAt : undefined,
      share: { email: true, phone: r() < 0.6, linkedin: r() < 0.8 },
      likes: [],
      passes: [],
      profileDone: true,
      questionnaireDone: true,
    };
  });
}

// Événement principal : 120 inscrits (toutes les entreprises + un 2e représentant pour les plus grandes).
const mainSpecs: Spec[] = [
  ...COMPANIES.map((_, i) => ({ i })),
  ...COMPANIES.map((c, i) => ({ i, c })).filter(({ c }) => c[2] === "10-49" || c[2] === "50+").map(({ i }) => ({ i, second: true })),
].slice(0, 120);
// Événement IA : tous les acteurs du numérique + des entreprises qui veulent s'équiper.
const iaSpecs: Spec[] = COMPANIES.map((c, i) => ({ c, i }))
  .filter(({ c, i }) => c[1] === "numerique" || i % 3 === 0)
  .slice(0, 36)
  .map(({ i }) => ({ i }));

// Matinale export (passée) : une trentaine d'entreprises tournées vers l'export et le commerce.
const matinaleSpecs: Spec[] = COMPANIES.map((c, i) => ({ c, i }))
  .filter(({ i }) => i % 2 === 1)
  .slice(0, 28)
  .map(({ i }) => ({ i }));

export const DEMO_PARTICIPANTS: Participant[] = [
  ...buildPeople(DEMO_EVENTS[0], mainSpecs, 17, 0.9, 30),
  ...buildPeople(DEMO_EVENTS[1], iaSpecs, 29, 0, 25),
  ...buildPeople(DEMO_EVENTS[3], matinaleSpecs, 41, 0.85, 20),
];

export const DEMO_COMPANY_COUNT = COMPANIES.length;
