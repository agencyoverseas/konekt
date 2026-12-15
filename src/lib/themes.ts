import { QUESTIONS_GENERAL, QUESTIONS_IA } from "./catalog";
import type { Question, Theme } from "./types";

/*
  Bibliothèque de thèmes
  ----------------------
  Un thème = questionnaire + besoins/offres mis en avant + secteurs visés.
  - Les modèles (ownerClientId null) sont gérés par NexusAI (super-admin).
  - Un client (ex. la CCI) duplique un modèle et modifie sa copie, sans toucher au modèle.
  - Un événement peut mélanger plusieurs thèmes : chaque participant choisit le sien,
    et les tables sont regroupées par zone de thème.
  La bibliothèque grandit au fil des demandes : informatique aujourd'hui, BTP demain, etc.
*/

const o = (id: string, fr: string, en: string) => ({ id, label: { fr, en } });
const tag = (themeId: string, qs: Question[]): Question[] => qs.map((q) => ({ ...q, themeId }));

const Q_BTP: Question[] = [
  { id: "btp-metier", type: "single", label: { fr: "Votre place dans la chaîne ?", en: "Your role in the chain?" }, options: [o("moa", "Maître d'ouvrage", "Project owner"), o("moe", "Maîtrise d'œuvre, études", "Design & engineering"), o("entreprise", "Entreprise de travaux", "Contractor"), o("fournisseur", "Fournisseur, négoce", "Supplier")] },
  { id: "btp-chantiers", type: "multiple", label: { fr: "Vos types de chantiers ?", en: "Your types of projects?" }, options: [o("neuf", "Construction neuve", "New build"), o("renovation", "Rénovation", "Renovation"), o("cyclonique", "Mise aux normes cycloniques", "Hurricane-proofing"), o("public", "Marchés publics", "Public tenders")] },
  { id: "btp-besoin", type: "single", label: { fr: "Votre urgence du moment ?", en: "Most pressing need?" }, options: [o("main", "Main-d'œuvre qualifiée", "Skilled labour"), o("appro", "Approvisionnement", "Supplies"), o("tresorerie", "Trésorerie", "Cash flow"), o("chantiers", "Remplir le carnet", "Win projects")] },
];

const Q_TOURISME: Question[] = [
  { id: "tou-saison", type: "single", label: { fr: "Votre saisonnalité ?", en: "Your seasonality?" }, options: [o("haute", "Surtout en haute saison", "Mostly high season"), o("annee", "Toute l'année", "All year"), o("croisiere", "Liée aux croisières", "Cruise-driven")] },
  { id: "tou-clients", type: "multiple", label: { fr: "Vos clients ?", en: "Your guests?" }, options: [o("us", "Nord-Américains", "North Americans"), o("eu", "Européens", "Europeans"), o("caraibe", "Caribéens", "Caribbean"), o("locaux", "Résidents", "Residents")] },
  { id: "tou-canal", type: "single", label: { fr: "Votre canal de vente n°1 ?", en: "Main sales channel?" }, options: [o("direct", "Vente directe", "Direct"), o("ota", "Plateformes (OTA)", "Online travel agencies"), o("agences", "Agences, réceptifs", "Agencies"), o("hotels", "Via les hôtels", "Through hotels")] },
];

const Q_COMMERCE: Question[] = [
  { id: "com-canal", type: "multiple", label: { fr: "Où vendez-vous ?", en: "Where do you sell?" }, options: [o("boutique", "En boutique", "In store"), o("web", "En ligne", "Online"), o("b2b", "Aux professionnels", "To businesses")] },
  { id: "com-appro", type: "single", label: { fr: "D'où viennent vos produits ?", en: "Where do your products come from?" }, options: [o("metropole", "Métropole, Europe", "Mainland France, Europe"), o("usa", "États-Unis", "United States"), o("local", "Production locale", "Local production"), o("mixte", "Mixte", "Mixed")] },
  { id: "com-enjeu", type: "single", label: { fr: "Votre enjeu principal ?", en: "Main challenge?" }, options: [o("couts", "Coût du fret", "Freight costs"), o("stock", "Gestion des stocks", "Stock management"), o("visibilite", "Visibilité", "Visibility"), o("concurrence", "Concurrence côté hollandais", "Dutch-side competition")] },
];

const Q_ENERGIE: Question[] = [
  { id: "ene-sujet", type: "multiple", label: { fr: "Vos sujets ?", en: "Your topics?" }, options: [o("solaire", "Solaire", "Solar"), o("eau", "Eau, dessalement", "Water, desalination"), o("dechets", "Déchets, recyclage", "Waste, recycling"), o("efficacite", "Économies d'énergie", "Energy efficiency")] },
  { id: "ene-role", type: "single", label: { fr: "Vous êtes…", en: "You are…" }, options: [o("porteur", "Porteur de solution", "Solution provider"), o("utilisateur", "Utilisateur, acheteur", "User, buyer"), o("financeur", "Financeur, institution", "Funder, institution")] },
  { id: "ene-horizon", type: "single", label: { fr: "Horizon de projet ?", en: "Project horizon?" }, options: [o("6m", "Moins de 6 mois", "Under 6 months"), o("1a", "Dans l'année", "Within a year"), o("plus", "Plus tard", "Later")] },
];

export const THEME_TEMPLATES: Theme[] = [
  {
    id: "th-general",
    name: { fr: "Général", en: "General" },
    description: { fr: "Rencontres d'affaires tous secteurs.", en: "Cross-sector business meetings." },
    ownerClientId: null,
    sectors: ["services", "sante", "finance", "formation", "immobilier", "transport", "commerce", "energie", "nautisme"],
    needs: ["clients", "fournisseurs", "partenaires", "financement", "recrutement", "marketing", "conseil", "assurance"],
    questions: tag("th-general", QUESTIONS_GENERAL),
  },
  {
    id: "th-numerique",
    name: { fr: "Numérique & IA", en: "Digital & AI" },
    description: { fr: "Entreprises qui s'équipent et prestataires du numérique.", en: "Businesses going digital and digital providers." },
    ownerClientId: null,
    sectors: ["numerique"],
    needs: ["digital", "ia", "formation", "clients", "partenaires", "financement"],
    questions: tag("th-numerique", QUESTIONS_IA),
  },
  {
    id: "th-btp",
    name: { fr: "BTP", en: "Construction" },
    description: { fr: "Donneurs d'ordre, entreprises de travaux, fournisseurs.", en: "Project owners, contractors, suppliers." },
    ownerClientId: null,
    sectors: ["btp"],
    needs: ["travaux", "fournisseurs", "logistique", "recrutement", "financement", "clients"],
    questions: tag("th-btp", Q_BTP),
  },
  {
    id: "th-tourisme",
    name: { fr: "Tourisme & hôtellerie", en: "Tourism & hospitality" },
    description: { fr: "Hébergeurs, restaurateurs, activités, nautisme.", en: "Lodging, restaurants, activities, marine." },
    ownerClientId: null,
    sectors: ["tourisme", "hotellerie", "nautisme"],
    needs: ["clients", "hebergement", "marketing", "partenaires", "recrutement", "fournisseurs"],
    questions: tag("th-tourisme", Q_TOURISME),
  },
  {
    id: "th-commerce",
    name: { fr: "Commerce & distribution", en: "Retail & distribution" },
    description: { fr: "Boutiques, grossistes, importateurs.", en: "Shops, wholesalers, importers." },
    ownerClientId: null,
    sectors: ["commerce"],
    needs: ["fournisseurs", "logistique", "marketing", "digital", "clients", "locaux"],
    questions: tag("th-commerce", Q_COMMERCE),
  },
  {
    id: "th-energie",
    name: { fr: "Énergie & environnement", en: "Energy & environment" },
    description: { fr: "Solaire, eau, déchets, efficacité énergétique.", en: "Solar, water, waste, energy efficiency." },
    ownerClientId: null,
    sectors: ["energie"],
    needs: ["energie", "financement", "partenaires", "travaux", "clients", "formation"],
    questions: tag("th-energie", Q_ENERGIE),
  },
];

/** Thème le plus adapté à un secteur (pour les profils de démo et la pré-sélection). */
export function themeForSector(sector: string, themeIds: string[], themes: Theme[]) {
  // Un thème spécialisé (BTP, tourisme…) passe avant le thème général.
  const inEvent = themes.filter((t) => themeIds.includes(t.id) && t.sectors.includes(sector));
  const hit = inEvent.find((t) => t.id !== "th-general" && t.sourceId !== "th-general") ?? inEvent[0];
  return hit?.id ?? themeIds.find((id) => id === "th-general") ?? themeIds[0];
}

/** Questions d'un événement = copie des questions de ses thèmes, dans l'ordre des thèmes. */
export function questionsOf(themeIds: string[], themes: Theme[]): Question[] {
  return themeIds.flatMap((id) => structuredClone(themes.find((t) => t.id === id)?.questions ?? []));
}

export const THEME_COLORS: Record<string, string> = {
  "th-general": "#2E6B4F",
  "th-numerique": "#3D5A80",
  "th-btp": "#B5713A",
  "th-tourisme": "#2A8C8C",
  "th-commerce": "#8A5A9E",
  "th-energie": "#7A8B2E",
};
/** Couleur de zone : celle du modèle d'origine pour une copie, sinon un vert neutre. */
export const themeColor = (t?: Theme) => (t ? (THEME_COLORS[t.id] ?? THEME_COLORS[t.sourceId ?? ""] ?? "#5B6B5F") : "#5B6B5F");
