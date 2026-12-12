import type { L10n, Question } from "./types";

export const SECTORS: { id: string; label: L10n }[] = [
  { id: "tourisme", label: { fr: "Tourisme & loisirs", en: "Tourism & leisure" } },
  { id: "hotellerie", label: { fr: "Hôtellerie & restauration", en: "Hospitality & food" } },
  { id: "btp", label: { fr: "BTP & construction", en: "Construction" } },
  { id: "commerce", label: { fr: "Commerce & distribution", en: "Retail & distribution" } },
  { id: "numerique", label: { fr: "Numérique & IT", en: "Digital & IT" } },
  { id: "services", label: { fr: "Services aux entreprises", en: "Business services" } },
  { id: "transport", label: { fr: "Transport & logistique", en: "Transport & logistics" } },
  { id: "nautisme", label: { fr: "Nautisme", en: "Marine" } },
  { id: "immobilier", label: { fr: "Immobilier", en: "Real estate" } },
  { id: "energie", label: { fr: "Énergie & environnement", en: "Energy & environment" } },
  { id: "sante", label: { fr: "Santé & bien-être", en: "Health & wellness" } },
  { id: "finance", label: { fr: "Banque & assurance", en: "Banking & insurance" } },
  { id: "formation", label: { fr: "Formation", en: "Training" } },
];

export const SIZES: { id: string; label: L10n }[] = [
  { id: "1", label: { fr: "Indépendant", en: "Self-employed" } },
  { id: "2-9", label: { fr: "2 à 9 salariés", en: "2-9 employees" } },
  { id: "10-49", label: { fr: "10 à 49 salariés", en: "10-49 employees" } },
  { id: "50+", label: { fr: "50 salariés et plus", en: "50+ employees" } },
];

// Ce que l'on cherche / ce que l'on propose : même liste, c'est ce qui permet le croisement besoin/offre.
export const NEEDS: { id: string; label: L10n }[] = [
  { id: "clients", label: { fr: "Nouveaux clients", en: "New customers" } },
  { id: "fournisseurs", label: { fr: "Fournisseurs", en: "Suppliers" } },
  { id: "partenaires", label: { fr: "Partenaires commerciaux", en: "Business partners" } },
  { id: "financement", label: { fr: "Financement", en: "Funding" } },
  { id: "recrutement", label: { fr: "Recrutement", en: "Hiring" } },
  { id: "marketing", label: { fr: "Marketing & communication", en: "Marketing & communication" } },
  { id: "digital", label: { fr: "Site web & digital", en: "Website & digital" } },
  { id: "ia", label: { fr: "IA & automatisation", en: "AI & automation" } },
  { id: "conseil", label: { fr: "Conseil juridique & comptable", en: "Legal & accounting advice" } },
  { id: "logistique", label: { fr: "Logistique & import", en: "Logistics & import" } },
  { id: "formation", label: { fr: "Formation des équipes", en: "Staff training" } },
  { id: "locaux", label: { fr: "Locaux & immobilier pro", en: "Premises & property" } },
  { id: "energie", label: { fr: "Énergie, eau & environnement", en: "Energy, water & environment" } },
  { id: "assurance", label: { fr: "Assurance", en: "Insurance" } },
  { id: "hebergement", label: { fr: "Hébergement & séjours clients", en: "Lodging for clients" } },
  { id: "travaux", label: { fr: "Travaux & rénovation", en: "Works & renovation" } },
];

export const labelOf = (list: { id: string; label: L10n }[], id: string, lang: "fr" | "en") =>
  list.find((x) => x.id === id)?.label[lang] ?? id;

const o = (id: string, fr: string, en: string) => ({ id, label: { fr, en } });

export const QUESTIONS_GENERAL: Question[] = [
  {
    id: "g-priorite",
    type: "single",
    label: { fr: "Votre priorité pour 2027 ?", en: "Your priority for 2027?" },
    options: [
      o("croissance", "Augmenter le chiffre d'affaires", "Grow revenue"),
      o("recrutement", "Recruter", "Hire"),
      o("digital", "Se digitaliser", "Go digital"),
      o("investir", "Investir, s'agrandir", "Invest and expand"),
      o("export", "Vendre hors de l'île", "Sell off-island"),
    ],
  },
  {
    id: "g-clientele",
    type: "multiple",
    label: { fr: "Votre clientèle principale ?", en: "Your main customers?" },
    options: [
      o("touristes", "Touristes", "Tourists"),
      o("residents", "Résidents", "Residents"),
      o("entreprises", "Entreprises (B2B)", "Businesses (B2B)"),
      o("public", "Collectivités", "Public sector"),
    ],
  },
  {
    id: "g-zone",
    type: "multiple",
    label: { fr: "Où travaillez-vous ?", en: "Where do you operate?" },
    options: [
      o("fr", "Partie française", "French side"),
      o("nl", "Partie hollandaise", "Dutch side"),
      o("caraibe", "Toute la Caraïbe", "Wider Caribbean"),
    ],
  },
  {
    id: "g-format",
    type: "single",
    label: { fr: "Collaboration préférée ?", en: "Preferred collaboration?" },
    options: [
      o("ponctuel", "Prestation ponctuelle", "One-off service"),
      o("durable", "Partenariat durable", "Long-term partnership"),
      o("sous-traitance", "Sous-traitance", "Subcontracting"),
    ],
  },
];

export const QUESTIONS_IA: Question[] = [
  {
    id: "ia-niveau",
    type: "single",
    label: { fr: "Où en êtes-vous avec l'IA ?", en: "Where are you with AI?" },
    options: [
      o("aucun", "Pas encore commencé", "Not started"),
      o("curieux", "Curieux, je me renseigne", "Curious, exploring"),
      o("tests", "Quelques tests", "Some tests"),
      o("production", "Déjà en production", "Already in production"),
    ],
  },
  {
    id: "ia-usages",
    type: "multiple",
    label: { fr: "Quels usages vous intéressent ?", en: "Which use cases interest you?" },
    options: [
      o("client", "Service client, chatbot", "Customer service, chatbot"),
      o("contenu", "Marketing, contenus", "Marketing, content"),
      o("admin", "Devis, factures, admin", "Quotes, invoices, admin"),
      o("donnees", "Analyse de données", "Data analysis"),
      o("resa", "Réservations, planning", "Bookings, scheduling"),
    ],
  },
  {
    id: "ia-role",
    type: "single",
    label: { fr: "Vous venez plutôt…", en: "You are here mainly…" },
    options: [
      o("equiper", "Pour vous équiper", "To get equipped"),
      o("fournir", "Pour proposer vos solutions", "To offer your solutions"),
      o("deux", "Les deux", "Both"),
    ],
  },
  {
    id: "ia-freins",
    type: "multiple",
    label: { fr: "Vos freins principaux ?", en: "Main obstacles?" },
    options: [
      o("cout", "Le coût", "Cost"),
      o("competences", "Les compétences", "Skills"),
      o("donnees", "Données et RGPD", "Data and GDPR"),
      o("temps", "Le temps", "Time"),
    ],
  },
  {
    id: "ia-budget",
    type: "single",
    label: { fr: "Budget numérique annuel ?", en: "Annual digital budget?" },
    options: [
      o("5k", "Moins de 5 000 €", "Under €5,000"),
      o("20k", "5 000 à 20 000 €", "€5,000-20,000"),
      o("50k", "20 000 à 50 000 €", "€20,000-50,000"),
      o("50k+", "Plus de 50 000 €", "Over €50,000"),
    ],
  },
];

export const QUESTION_TEMPLATES = { general: QUESTIONS_GENERAL, ia: QUESTIONS_IA };
