"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useStore } from "@/lib/store";
import { CONTACT_EMAIL, CONTACT_WHATSAPP, DEMO_EVENT_SLUG } from "@/lib/demo";
import { BASE, asset } from "@/lib/base";

type Lang = "fr" | "en";
type T = (fr: string, en: string) => string;

/*
  Landing Konekt, deux étages :
  1. pour la CCI (décideurs) : promesse, problème, fonctionnement, outils organisateur, thèmes, données, contact ;
  2. pour les participants : QR code / bouton qui ouvre l'appli de l'événement de démo, aide à l'installation, FAQ.
  Les visuels sont de vraies captures de l'app (public/landing), mises en scène comme la référence.
*/
export function Landing() {
  const { lang, setLang } = useStore();
  const t: T = (fr, en) => (lang === "fr" ? fr : en);
  const appHref = `/e/${DEMO_EVENT_SLUG}`;
  useReveal();

  return (
    <div className="lp min-h-dvh">
      <Nav t={t} lang={lang} setLang={setLang} appHref={appHref} />
      <main>
        <Hero t={t} lang={lang} appHref={appHref} />
        <Capacities t={t} />
        <Problem t={t} />
        <HowItWorks t={t} lang={lang} />
        <Organisers t={t} lang={lang} />
        <Themes t={t} />
        <Privacy t={t} />
        <Participants t={t} lang={lang} appHref={appHref} />
        <Contact t={t} />
      </main>
      <Footer t={t} lang={lang} />
    </div>
  );
}

/* ---------- Animation d'apparition (discrète, coupée si l'appareil demande moins d'animations) ---------- */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".lp .reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/* ---------- Icônes propres à la landing (trait 1.8) ---------- */
const LP_ICONS = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  play: "M9 7.5v9l7.5-4.5z",
  store: "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z",
  palette: "M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2zM7.5 12h.01M9.5 8h.01M14.5 8h.01",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  table: "M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 22v-1a7 7 0 0 1 14 0v1M3 13h18",
  dash: "M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-4H4z",
  check: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  forms: "M9 4h6M8 2h8v4H8zM6 4H5a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-1M8 12h8M8 16h5",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",
  card: "M3 6h18v12H3zM3 10h18M7 15h4",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  chevron: "M6 9l6 6 6-6",
  whatsapp: "M4 20l1.3-3.9A8 8 0 1 1 8 19zM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1-.4-2-1.4-2.4-2.4l.9-1-1-2z",
  apple: "M15.5 3c.1 1.2-.4 2.3-1.1 3.1-.7.8-1.8 1.3-2.8 1.2-.1-1.1.4-2.3 1.1-3 .8-.8 1.9-1.3 2.8-1.3zM19 16.5c-.5 1.2-.8 1.7-1.5 2.8-1 1.4-2.3 3.1-3.9 3.1-1.4 0-1.8-.9-3.7-.9-1.9 0-2.3.9-3.7.9-1.6 0-2.8-1.6-3.8-3C.6 15.6.3 11.2 1.9 8.8 3 7.1 4.8 6.1 6.5 6.1c1.7 0 2.8.9 4.3.9 1.4 0 2.2-.9 4.3-.9 1.5 0 3.1.8 4.2 2.2-3.7 2-3.1 7.3-.3 8.2z",
  android: "M7 10h10v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1zM7 9a5 5 0 0 1 10 0zM9.5 6.5h.01M14.5 6.5h.01M8 4l1.5 2M16 4l-1.5 2M4.5 11v5M19.5 11v5",
} as const;
type LpIconName = keyof typeof LP_ICONS;
function I({ name, className = "h-5 w-5" }: { name: LpIconName; className?: string }) {
  const filled = name === "play" || name === "apple";
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke={filled ? "none" : "currentColor"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={LP_ICONS[name]} />
    </svg>
  );
}

const shot = (lang: Lang, name: string) => `${BASE}/landing/${lang}-${name}.webp`;

/* ---------- Boutons ---------- */
function PrimaryLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-[var(--lp-lime)] px-6 text-sm font-bold tracking-wide text-[var(--lp-lime-ink)] uppercase shadow-[0_0_30px_rgba(180,239,58,0.25)] transition hover:shadow-[0_0_44px_rgba(180,239,58,0.45)] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none ${className}`}
    >
      {children}
      <I name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/* ---------- Menu pilule (comme la référence) ---------- */
function Nav({ t, lang, setLang, appHref }: { t: T; lang: Lang; setLang: (l: Lang) => void; appHref: string }) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#accueil", label: t("Accueil", "Home") },
    { href: "#fonctionnement", label: t("Comment ça marche", "How it works") },
    { href: "#organisateurs", label: t("Organisateurs", "Organisers") },
    { href: "#participants", label: t("Participants", "Attendees") },
    { href: "#contact", label: t("Contact", "Contact") },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-[var(--lp-bg)]/80 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a href="#accueil" className="flex items-center gap-2.5" aria-label="Konekt">
          <img src={asset("/brand/konekt-kx.png")} alt="" width={46} height={27} className="h-7 w-auto" />
          <span className="leading-none">
            <span className="block text-lg font-extrabold tracking-[0.08em]">
              KONEK<span className="text-[var(--lp-lime)]">T</span>
            </span>
            <span className="mt-0.5 block text-[10px] font-medium tracking-[0.12em] text-[var(--lp-ink-3)] uppercase">by NexusAI Agency</span>
          </span>
        </a>

        <nav aria-label={t("Sections", "Sections")} className="hidden items-center gap-1 rounded-full bg-white p-1 shadow-[0_10px_30px_rgba(0,0,0,0.35)] lg:flex">
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${i === 0 ? "bg-[#0b1a12] text-white" : "text-[#14211a] hover:bg-[#eef3ec]"}`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-white/8 p-0.5 text-xs font-bold" role="group" aria-label="Langue / Language">
            {(["fr", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`h-8 w-9 rounded-full uppercase transition ${lang === l ? "bg-[var(--lp-lime)] text-[var(--lp-lime-ink)]" : "text-[var(--lp-ink-2)] hover:text-white"}`}
              >
                {l}
              </button>
            ))}
          </div>
          <Link
            href={appHref}
            className="hidden h-10 items-center gap-2 rounded-full bg-[var(--lp-lime)] px-4 text-xs font-bold tracking-wide text-[var(--lp-lime-ink)] uppercase sm:inline-flex"
          >
            {t("Ouvrir l'app", "Open the app")}
          </Link>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/8 lg:hidden"
            aria-expanded={open}
            aria-controls="lp-menu"
            aria-label={open ? t("Fermer le menu", "Close menu") : t("Ouvrir le menu", "Open menu")}
            onClick={() => setOpen((o) => !o)}
          >
            <I name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <nav id="lp-menu" className="border-t border-[var(--lp-line)] bg-[var(--lp-bg)] px-5 pb-5 lg:hidden" aria-label={t("Sections", "Sections")}>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex h-12 items-center border-b border-[var(--lp-line)] text-base font-semibold">
              {l.label}
            </a>
          ))}
          <PrimaryLink href={appHref} className="mt-4 w-full">
            {t("Ouvrir l'app", "Open the app")}
          </PrimaryLink>
        </nav>
      )}
    </header>
  );
}

/* ---------- Haut de page ---------- */
function Hero({ t, lang, appHref }: { t: T; lang: Lang; appHref: string }) {
  const perks: { icon: LpIconName; a: string; b: string }[] = [
    { icon: "store", a: t("Sans store", "No app store"), b: t("Appli web installable", "Installable web app") },
    { icon: "shield", a: t("RGPD", "GDPR"), b: t("Chacun choisit ce qu'il partage", "Everyone picks what they share") },
    { icon: "globe", a: "FR + EN", b: t("Pensé pour Saint-Martin", "Built for Saint-Martin") },
    { icon: "palette", a: t("Marque blanche", "White label"), b: t("Logo et couleur de l'organisateur", "Organiser's logo and colour") },
  ];
  return (
    <section id="accueil" className="relative">
      <div className="glow top-[-10rem] right-[-8rem] h-[42rem] w-[42rem]" aria-hidden />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-10 pb-16 md:px-8 lg:grid-cols-12 lg:pt-16 lg:pb-24">
        <div className="reveal lg:col-span-6">
          <p className="kick">{t("Rencontres d'affaires · Saint-Martin", "Business matchmaking · Saint-Martin")}</p>
          <h1 className="mt-6 text-[2.9rem] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl xl:text-7xl">
            {t("Chaque rencontre", "Every meeting")}
            <br />
            <span className="script underline-brush text-[1.12em] leading-[0.9]">{t("compte.", "counts.")}</span>
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-[var(--lp-ink-2)]">
            {t(
              "Konekt met en relation les bonnes entreprises, avant et pendant vos événements. Un questionnaire, une sélection compatible, un like mutuel, et chacun sait à quelle table s'asseoir.",
              "Konekt connects the right businesses, before and during your events. One questionnaire, a compatible shortlist, a mutual like, and everyone knows which table to sit at."
            )}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
            <PrimaryLink href={appHref}>{t("Ouvrir l'app", "Open the app")}</PrimaryLink>
            <Link href="/admin" className="group inline-flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0b1a12] transition group-hover:scale-105">
                <I name="play" className="ml-0.5 h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold">{t("Voir le tableau de bord", "See the dashboard")}</span>
                <span className="block text-xs text-[var(--lp-ink-3)]">{t("Démo organisateur", "Organiser demo")}</span>
              </span>
            </Link>
          </div>
          <ul className="mt-12 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5">
            {perks.map((p) => (
              <li key={p.a} className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(180,239,58,0.45)] text-[var(--lp-lime)]">
                  <I name={p.icon} className="h-[18px] w-[18px]" />
                </span>
                <span className="text-xs leading-snug">
                  <span className="block font-bold text-white">{p.a}</span>
                  <span className="block text-[var(--lp-ink-3)]">{p.b}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Mise en scène : téléphone sur socle, halo, emblème */}
        <div className="reveal relative mx-auto h-[34rem] w-full max-w-[34rem] sm:h-[40rem] lg:col-span-6" aria-hidden>
          <div className="halo top-[2%] left-1/2 h-[25rem] w-[25rem] -translate-x-1/2 sm:h-[30rem] sm:w-[30rem]" />
          <div className="podium bottom-[2%] left-1/2 h-24 w-[88%] -translate-x-1/2" />
          <img src={asset(`/brand/konekt-emblem-${lang}.webp`)} alt="" className="absolute top-[6%] left-0 z-10 hidden w-[30%] sm:block max-w-[10rem] drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]" />
          <div className="absolute bottom-[8%] left-[56%] w-[14.5rem] -translate-x-1/2 sm:w-[17rem]">
            <div className="phone float" style={{ animationDelay: "-2s" }}>
              <img src={shot(lang, "selection")} alt="" width={390} height={844} />
            </div>
          </div>
          <div className="absolute right-0 bottom-[22%] hidden w-[11rem] rounded-2xl border border-[var(--lp-line)] bg-[var(--lp-card)]/90 p-4 shadow-2xl backdrop-blur sm:block">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--lp-lime)] uppercase">{t("Match", "Match")}</p>
            <p className="mt-1 text-2xl font-extrabold">64 %</p>
            <p className="mt-1 text-xs text-[var(--lp-ink-2)]">{t("Il propose ce que vous cherchez", "They offer what you need")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Capacités (chiffres vrais, vérifiables dans la démo) ---------- */
function Capacities({ t }: { t: T }) {
  const items = [
    { v: "200", a: t("participants par événement", "attendees per event"), pre: t("jusqu'à", "up to") },
    { v: "6", a: t("thèmes prêts à l'emploi", "ready-made themes"), pre: "" },
    { v: "1 → 6", a: t("tours de tables recomposés", "table rounds, recomposed"), pre: "" },
    { v: "2", a: t("langues : français, anglais", "languages: French, English"), pre: "" },
  ];
  return (
    <section aria-label={t("Capacités", "Capabilities")} className="border-y border-[var(--lp-line)] bg-[var(--lp-bg-2)]">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 md:px-8 lg:grid-cols-4">
        {items.map((i) => (
          <li key={i.a} className="reveal px-2 py-8 lg:px-6">
            <span className="block h-4 text-xs font-semibold tracking-[0.14em] text-[var(--lp-ink-3)] uppercase">{i.pre}</span>
            <span className="block text-4xl font-extrabold tracking-tight text-white tabular-nums md:text-5xl">{i.v}</span>
            <span className="mt-1 block text-sm text-[var(--lp-ink-2)]">{i.a}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectionHead({ kick, title, sub, center }: { kick: string; title: React.ReactNode; sub?: string; center?: boolean }) {
  return (
    <div className={`reveal max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <p className="kick">{kick}</p>
      <h2 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] md:text-5xl">{title}</h2>
      {sub && <p className="mt-5 text-lg leading-relaxed text-[var(--lp-ink-2)]">{sub}</p>}
    </div>
  );
}

/* ---------- Le problème ---------- */
function Problem({ t }: { t: T }) {
  const rows = [
    {
      bad: t("On parle aux gens qu'on connaît déjà.", "People talk to those they already know."),
      good: t("L'algorithme propose des profils nouveaux et compatibles, avec ses raisons.", "The algorithm suggests new, compatible profiles, with its reasons."),
    },
    {
      bad: t("Les cartes de visite finissent au fond d'un sac.", "Business cards end up at the bottom of a bag."),
      good: t("Un match = les coordonnées choisies + un créneau sur place.", "A match = chosen contact details + a slot on site."),
    },
    {
      bad: t("L'organisateur ne sait pas ce qui s'est passé.", "The organiser has no idea what happened."),
      good: t("Présents, matchs, tables, satisfaction : tout est mesuré.", "Attendance, matches, tables, satisfaction: everything is measured."),
    },
  ];
  return (
    <section id="projet" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <SectionHead
        kick={t("Le constat", "The problem")}
        title={t("Un événement réussi, ce n'est pas une salle pleine.", "A great event isn't a full room.")}
        sub={t(
          "C'est le nombre de rendez-vous utiles qui en sortent. Konekt transforme une soirée de networking en rencontres préparées.",
          "It's the number of useful meetings that come out of it. Konekt turns a networking night into prepared meetings."
        )}
      />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {rows.map((r, i) => (
          <article key={i} className="reveal rounded-3xl border border-[var(--lp-line)] bg-[var(--lp-card)] p-6" style={{ transitionDelay: `${i * 80}ms` }}>
            <p className="text-sm text-[var(--lp-ink-3)] line-through decoration-[rgba(255,255,255,0.25)]">{r.bad}</p>
            <p className="mt-4 flex gap-3 text-base font-semibold text-white">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--lp-lime)]" aria-hidden />
              {r.good}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------- Comment ça marche (4 cartes, comme « Shop by category ») ---------- */
function HowItWorks({ t, lang }: { t: T; lang: Lang }) {
  const steps = [
    {
      n: "01",
      title: t("Scan & questionnaire", "Scan & questionnaire"),
      text: t("Le participant scanne le QR code et répond à quelques questions sur son thème. 2 minutes, sans mot de passe.", "Attendees scan the QR code and answer a few questions on their theme. 2 minutes, no password."),
      img: "questionnaire",
    },
    {
      n: "02",
      title: t("Sélection compatible", "Compatible shortlist"),
      text: t("Konekt propose des profils avec un score en % et ses raisons : besoin ↔ offre, points communs.", "Konekt suggests profiles with a % score and its reasons: need ↔ offer, common ground."),
      img: "selection",
    },
    {
      n: "03",
      title: t("Like mutuel = match", "Mutual like = match"),
      text: t("Seuls les intérêts réciproques deviennent des matchs. Chacun choisit les coordonnées qu'il partage.", "Only mutual interest becomes a match. Everyone chooses which contact details to share."),
      img: "match",
      shift: "-38%",
    },
    {
      n: "04",
      title: t("Le jour J, la bonne table", "On the day, the right table"),
      text: t("À chaque tour, chacun voit sa table, ses voisins et le plan de sa zone. Les RDV 1:1 ont leur créneau.", "Each round, everyone sees their table, neighbours and zone map. 1:1 meetings get their slot."),
      img: "programme",
    },
  ] as { n: string; title: string; text: string; img: string; shift?: string }[];
  return (
    <section id="fonctionnement" className="relative bg-[var(--lp-bg-2)] py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            kick={t("Comment ça marche", "How it works")}
            title={
              <>
                {t("Du QR code à la ", "From QR code to the ")}
                <span className="script">{t("poignée de main.", "handshake.")}</span>
              </>
            }
          />
          <a href="#participants" className="reveal inline-flex items-center gap-2 text-sm font-semibold text-[var(--lp-ink-2)] hover:text-white">
            {t("Côté participant", "Attendee side")}
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--lp-lime)] text-[var(--lp-lime-ink)]">
              <I name="arrow" className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li
              key={s.n}
              className="reveal group relative flex flex-col overflow-hidden rounded-3xl border border-[var(--lp-line)] bg-gradient-to-b from-[var(--lp-card-2)] to-[var(--lp-card)] transition hover:border-[rgba(180,239,58,0.35)]"
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <div className="relative h-64 overflow-hidden">
                <div className="glow top-6 left-1/2 h-56 w-56 -translate-x-1/2" aria-hidden />
                <img
                  src={shot(lang, s.img)}
                  alt=""
                  width={390}
                  height={844}
                  loading="lazy"
                  style={s.shift ? { translate: `-50% ${s.shift}` } : undefined}
                  className="absolute top-6 left-1/2 w-[62%] -translate-x-1/2 rounded-[1.4rem] border-[5px] border-[#1a2820] shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:-translate-y-2"
                />
              </div>
              <div className="relative flex-1 border-t border-[var(--lp-line)] bg-[var(--lp-card)] p-5">
                <p className="text-xs font-bold tracking-[0.18em] text-[var(--lp-lime)]">{s.n}</p>
                <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--lp-ink-2)]">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Outils de l'organisateur (bannière comme « New arrival ») ---------- */
function Organisers({ t, lang }: { t: T; lang: Lang }) {
  const tools: { icon: LpIconName; title: string; text: string }[] = [
    { icon: "dash", title: t("Tableau de bord en direct", "Live dashboard"), text: t("Présents, remplissage des tables, matchs, arrivées par quart d'heure.", "Attendance, table fill, matches, arrivals every 15 minutes.") },
    { icon: "table", title: t("Tables & plan de salle", "Tables & floor plan"), text: t("L'algorithme compose les tables par zone de thème, vous ajustez à la main.", "The algorithm builds tables by theme zone, you adjust by hand.") },
    { icon: "check", title: t("Accueil par QR code", "QR check-in"), text: t("Badge scanné à l'entrée, compteur des présents, rééquilibrage des absents.", "Badge scanned at the door, live headcount, no-shows rebalanced.") },
    { icon: "forms", title: t("Questionnaires par thème", "Themed questionnaires"), text: t("Choix unique ou multiple, adaptés au sujet de chaque événement.", "Single or multiple choice, tailored to each event's topic.") },
    { icon: "mail", title: t("Email après l'événement", "Post-event email"), text: t("Chacun reçoit ses contacts (ce que chacun a accepté de partager) et un mini-sondage.", "Everyone gets their contacts (only what each person agreed to share) and a short survey.") },
    { icon: "chart", title: t("Bilan & exports", "Report & exports"), text: t("Statistiques, satisfaction, export CSV et PDF pour vos partenaires.", "Statistics, satisfaction, CSV and PDF export for your partners.") },
  ];
  return (
    <section id="organisateurs" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <div className="reveal relative overflow-hidden rounded-[2rem] border border-[var(--lp-line)] bg-gradient-to-br from-[#0f2418] via-[#0b1a12] to-[#07120c] p-6 md:p-12">
        <div className="glow -top-20 -left-20 h-[28rem] w-[28rem]" aria-hidden />
        <div className="relative grid items-center gap-12 lg:grid-cols-12">
          <div className="relative order-2 lg:order-1 lg:col-span-7">
            <div className="laptop relative">
              <img src={shot(lang, "admin-dash")} alt={t("Tableau de bord Konekt le jour de l'événement", "Konekt dashboard on event day")} width={2160} height={1350} loading="lazy" />
            </div>
            <div className="phone absolute -right-2 -bottom-10 hidden w-[9.5rem] md:block">
              <img src={shot(lang, "programme")} alt="" width={390} height={844} loading="lazy" />
            </div>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-5">
            <p className="kick">{t("Pour l'organisateur", "For the organiser")}</p>
            <h2 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] md:text-5xl">
              {t("Tout l'événement,", "The whole event,")}
              <br />
              <span className="script">{t("en direct.", "live.")}</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-[var(--lp-ink-2)]">
              {t(
                "La CCI crée ses événements et ses questionnaires, suit les arrivées et les tables minute par minute, et repart avec un bilan chiffré.",
                "The chamber creates its events and questionnaires, follows arrivals and tables minute by minute, and leaves with a measured report."
              )}
            </p>
            <Link href="/admin" className="mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-[var(--lp-lime)] px-6 text-sm font-bold tracking-wide text-[var(--lp-lime-ink)] uppercase">
              {t("Explorer la démo", "Explore the demo")}
              <I name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((x, i) => (
          <li key={x.title} className="reveal flex gap-4 rounded-3xl border border-[var(--lp-line)] bg-[var(--lp-card)] p-6" style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-[var(--lp-lime)]">
              <I name={x.icon} />
            </span>
            <span>
              <span className="block font-bold">{x.title}</span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--lp-ink-2)]">{x.text}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="reveal mt-6 grid gap-4 md:grid-cols-2">
        {[
          { img: "admin-tables", cap: t("Tables & planning : plan de salle par zone de thème", "Tables & schedule: floor plan by theme zone") },
          { img: "admin-accueil", cap: t("Accueil : check-in et compteur des présents", "Check-in desk and live headcount") },
        ].map((s) => (
          <figure key={s.img} className="overflow-hidden rounded-3xl border border-[var(--lp-line)] bg-[var(--lp-card)]">
            <img src={shot(lang, s.img)} alt={s.cap} width={2160} height={1350} loading="lazy" className="w-full" />
            <figcaption className="px-5 py-4 text-sm text-[var(--lp-ink-2)]">{s.cap}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- Thèmes ---------- */
function Themes({ t }: { t: T }) {
  const themes = [
    t("Général", "General"),
    t("Numérique & IA", "Digital & AI"),
    t("BTP", "Construction"),
    t("Tourisme & hôtellerie", "Tourism & hospitality"),
    t("Commerce & distribution", "Retail & distribution"),
    t("Énergie & environnement", "Energy & environment"),
  ];
  return (
    <section className="border-y border-[var(--lp-line)] bg-[var(--lp-bg-2)] py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHead
            kick={t("Bibliothèque de thèmes", "Themes library")}
            title={t("Un questionnaire adapté à chaque sujet.", "A questionnaire fit for every topic.")}
            sub={t(
              "Chaque thème apporte ses questions, ses besoins et offres, ses secteurs. Un événement peut en mélanger plusieurs : les tables sont regroupées par zone.",
              "Each theme brings its questions, needs and offers, and sectors. An event can mix several: tables are grouped by zone."
            )}
          />
        </div>
        <ul className="reveal flex flex-wrap gap-3 lg:col-span-7 lg:justify-end">
          {themes.map((th) => (
            <li key={th} className="rounded-full border border-[var(--lp-line)] bg-[var(--lp-card)] px-5 py-3 text-sm font-semibold">
              {th}
            </li>
          ))}
          <li className="rounded-full border border-dashed border-[rgba(180,239,58,0.5)] px-5 py-3 text-sm font-semibold text-[var(--lp-lime)]">{t("+ vos thèmes", "+ your themes")}</li>
        </ul>
      </div>
    </section>
  );
}

/* ---------- Données & confiance ---------- */
function Privacy({ t }: { t: T }) {
  const items: { icon: LpIconName; title: string; text: string }[] = [
    { icon: "lock", title: t("Sans mot de passe", "No password"), text: t("Connexion par lien magique envoyé par email.", "Sign-in with a magic link sent by email.") },
    { icon: "user", title: t("Le participant décide", "Attendees decide"), text: t("Il choisit les coordonnées que ses matchs verront.", "They choose which contact details their matches see.") },
    { icon: "shield", title: t("Consentement explicite", "Explicit consent"), text: t("Accord demandé avant tout traitement des données.", "Consent requested before any data processing.") },
    { icon: "palette", title: t("Aux couleurs de la CCI", "In the chamber's colours"), text: t("Logo et couleur de l'organisateur dans l'appli.", "Organiser's logo and colour in the app.") },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <SectionHead center kick={t("Données & confiance", "Data & trust")} title={t("Pensé pour le RGPD dès le départ.", "Built for GDPR from day one.")} />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((x, i) => (
          <li key={x.title} className="reveal rounded-3xl border border-[var(--lp-line)] bg-[var(--lp-card)] p-6" style={{ transitionDelay: `${i * 70}ms` }}>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(180,239,58,0.45)] text-[var(--lp-lime)]">
              <I name={x.icon} />
            </span>
            <p className="mt-4 font-bold">{x.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--lp-ink-2)]">{x.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Bloc participants : QR, installation, FAQ ---------- */
function Participants({ t, lang, appHref }: { t: T; lang: Lang; appHref: string }) {
  const [url, setUrl] = useState("");
  const [os, setOs] = useState<"ios" | "android">("ios");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'origine et le système ne sont connus que dans le navigateur
    setUrl(`${window.location.origin}${BASE}${appHref}/`);
    if (/Android/i.test(navigator.userAgent)) setOs("android");
  }, [appHref]);

  const steps = [
    t("Scannez le QR code de l'événement (ou touchez le bouton).", "Scan the event QR code (or tap the button)."),
    t("Entrez votre email : un lien magique vous connecte.", "Enter your email: a magic link signs you in."),
    t("Remplissez votre profil et le questionnaire du thème.", "Fill in your profile and the theme questionnaire."),
    t("Likez les profils qui vous intéressent, retrouvez vos matchs et votre table.", "Like the profiles you want to meet, find your matches and your table."),
  ];
  const install = {
    ios: [
      t("Ouvrez le lien dans Safari.", "Open the link in Safari."),
      t("Touchez le bouton Partager (carré avec une flèche).", "Tap the Share button (square with an arrow)."),
      t("Choisissez « Sur l'écran d'accueil », puis « Ajouter ».", "Choose “Add to Home Screen”, then “Add”."),
    ],
    android: [
      t("Ouvrez le lien dans Chrome.", "Open the link in Chrome."),
      t("Touchez « Installer » dans le bandeau, ou le menu ⋮ puis « Installer l'application ».", "Tap “Install” in the banner, or the ⋮ menu then “Install app”."),
      t("L'icône Konekt apparaît sur votre écran d'accueil.", "The Konekt icon appears on your home screen."),
    ],
  };
  const faq = [
    {
      q: t("Faut-il télécharger l'appli dans un store ?", "Do I need to download it from an app store?"),
      a: t(
        "Non. Konekt est une appli web : elle s'ouvre dans le navigateur et peut s'ajouter à l'écran d'accueil en deux gestes, comme une appli classique.",
        "No. Konekt is a web app: it opens in your browser and can be added to your home screen in two taps, like a regular app."
      ),
    },
    {
      q: t("Ai-je besoin d'un mot de passe ?", "Do I need a password?"),
      a: t("Non. Vous recevez un lien de connexion par email, valable une heure.", "No. You receive a sign-in link by email, valid for one hour."),
    },
    {
      q: t("Qui voit mes coordonnées ?", "Who sees my contact details?"),
      a: t(
        "Uniquement vos matchs, c'est-à-dire les personnes qui vous ont choisi et que vous avez choisies. Et seulement les coordonnées que vous avez cochées.",
        "Only your matches, meaning people who picked you and whom you picked. And only the details you ticked."
      ),
    },
    {
      q: t("Et si le wifi de la salle tombe ?", "What if the venue wifi drops?"),
      a: t("Les écrans déjà ouverts restent consultables : votre table et vos matchs restent sous la main.", "Screens you've already opened stay available: your table and matches remain at hand."),
    },
    {
      q: t("L'appli est-elle en anglais ?", "Is the app available in English?"),
      a: t("Oui, tout est en français et en anglais, avec un bouton pour changer de langue.", "Yes, everything is in French and English, with a button to switch."),
    },
  ];

  return (
    <section id="participants" className="relative bg-[var(--lp-bg-2)] py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="reveal relative overflow-hidden rounded-[2rem] border border-[var(--lp-line)] bg-[var(--lp-card)] p-6 md:p-12">
          <div className="glow -right-24 -bottom-24 h-[30rem] w-[30rem]" aria-hidden />
          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="kick">{t("Vous participez à un événement ?", "Attending an event?")}</p>
              <h2 className="mt-4 text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] md:text-5xl">
                {t("Votre appli, ", "Your app, ")}
                <span className="script">{t("en un scan.", "one scan away.")}</span>
              </h2>
              <ol className="mt-8 space-y-4">
                {steps.map((s, i) => (
                  <li key={i} className="flex items-start gap-4">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--lp-lime)] text-sm font-extrabold text-[var(--lp-lime-ink)] tabular-nums">{i + 1}</span>
                    <span className="pt-1 text-[var(--lp-ink-2)]">{s}</span>
                  </li>
                ))}
              </ol>
              <PrimaryLink href={appHref} className="mt-9 md:hidden">
                {t("Ouvrir l'app", "Open the app")}
              </PrimaryLink>
            </div>
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-xs rounded-3xl bg-white p-6 text-center text-[#0b1a12] shadow-[0_0_60px_rgba(180,239,58,0.2)]">
                <div className="mx-auto aspect-square w-full max-w-[13rem]">
                  {url ? (
                    <QRCodeSVG value={url} size={208} level="M" marginSize={0} fgColor="#0b1a12" className="h-full w-full" title={t("QR code de l'appli Konekt", "Konekt app QR code")} />
                  ) : (
                    <div className="h-full w-full rounded-xl bg-[#eef3ec]" />
                  )}
                </div>
                <p className="mt-4 text-sm font-bold">{t("Scannez avec l'appareil photo", "Scan with your camera")}</p>
                <p className="mt-1 text-xs text-[#4b5a50]">{t("Démo : Rencontres d'affaires de Saint-Martin", "Demo: Saint-Martin Business Meetings")}</p>
                <Link href={appHref} className="mt-4 hidden h-11 items-center justify-center gap-2 rounded-full bg-[#0b1a12] px-5 text-xs font-bold tracking-wide text-white uppercase md:inline-flex">
                  {t("Ou ouvrir sur cet appareil", "Or open on this device")}
                  <I name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="reveal rounded-[2rem] border border-[var(--lp-line)] bg-[var(--lp-card)] p-6 md:p-8 lg:col-span-5">
            <h3 className="text-xl font-bold">{t("Ajouter Konekt à l'écran d'accueil", "Add Konekt to your home screen")}</h3>
            <div className="mt-5 inline-flex rounded-full bg-white/6 p-1 text-sm font-semibold" role="tablist" aria-label={t("Système", "System")}>
              {(
                [
                  ["ios", "iPhone", "apple"],
                  ["android", "Android", "android"],
                ] as const
              ).map(([k, label, icon]) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={os === k}
                  onClick={() => setOs(k)}
                  className={`inline-flex h-10 items-center gap-2 rounded-full px-4 transition ${os === k ? "bg-[var(--lp-lime)] text-[var(--lp-lime-ink)]" : "text-[var(--lp-ink-2)] hover:text-white"}`}
                >
                  <I name={icon} className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
            <ol className="mt-6 space-y-4" role="tabpanel">
              {install[os].map((s, i) => (
                <li key={i} className="flex gap-4 text-sm leading-relaxed">
                  <span className="text-xs font-bold tracking-[0.16em] text-[var(--lp-lime)] tabular-nums">0{i + 1}</span>
                  <span className="text-[var(--lp-ink-2)]">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="reveal lg:col-span-7">
            <h3 className="px-1 text-xl font-bold">{t("Questions fréquentes", "FAQ")}</h3>
            <div className="mt-4 divide-y divide-[var(--lp-line)] rounded-[2rem] border border-[var(--lp-line)] bg-[var(--lp-card)]">
              {faq.map((f, i) => (
                <details key={i} className="group px-6 py-1 md:px-8" name="lp-faq">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <I name="chevron" className="h-5 w-5 shrink-0 text-[var(--lp-lime)] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-[var(--lp-ink-2)]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only">{lang}</span>
    </section>
  );
}

/* ---------- Contact (sur devis) ---------- */
function Contact({ t }: { t: T }) {
  const subject = encodeURIComponent(t("Konekt pour notre prochain événement", "Konekt for our next event"));
  const waText = encodeURIComponent(t("Bonjour, je souhaite en savoir plus sur Konekt pour un événement.", "Hello, I'd like to know more about Konekt for an event."));
  const email = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}?subject=${subject}` : "";
  const wa = CONTACT_WHATSAPP ? `https://wa.me/${CONTACT_WHATSAPP}?text=${waText}` : "";
  const missing = t("à compléter", "to be added");
  return (
    <section id="contact" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <div className="reveal relative overflow-hidden rounded-[2rem] border border-[rgba(180,239,58,0.25)] bg-gradient-to-br from-[#12301d] via-[#0b1a12] to-[#07120c] p-8 text-center md:p-16">
        <div className="glow top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2" aria-hidden />
        <div className="relative">
          <p className="kick justify-center">{t("Sur devis", "Custom quote")}</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-3xl leading-[1.08] font-extrabold tracking-[-0.03em] md:text-5xl">
            {t("Parlons de votre ", "Let's talk about your ")}
            <span className="script">{t("prochain événement.", "next event.")}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-[var(--lp-ink-2)]">
            {t(
              "Une démo sur vos propres thèmes. Nous configurons l'événement avec vous et restons à vos côtés le jour J.",
              "A demo on your own themes. We set up the event with you and stay by your side on the day."
            )}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ContactButton href={email} icon="mail" label={t("Écrire un email", "Send an email")} missing={missing} primary />
            <ContactButton href={wa} icon="whatsapp" label="WhatsApp" missing={missing} />
          </div>
        </div>
      </div>
    </section>
  );
}
function ContactButton({ href, icon, label, missing, primary }: { href: string; icon: LpIconName; label: string; missing: string; primary?: boolean }) {
  const cls = `inline-flex h-12 items-center gap-3 rounded-full px-6 text-sm font-bold ${primary ? "bg-[var(--lp-lime)] text-[var(--lp-lime-ink)]" : "border border-white/25 text-white hover:bg-white/5"}`;
  if (!href)
    return (
      <span className={`${cls} cursor-not-allowed opacity-60`} aria-disabled="true">
        <I name={icon} />
        {label} ({missing})
      </span>
    );
  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls}>
      <I name={icon} />
      {label}
    </a>
  );
}

/* ---------- Pied de page ---------- */
function Footer({ t, lang }: { t: T; lang: Lang }) {
  return (
    <footer className="border-t border-[var(--lp-line)] bg-[#040a07]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <img src={asset(`/brand/konekt-emblem-${lang}.webp`)} alt="Konekt" width={640} height={640} className="h-28 w-auto" loading="lazy" />
          <p className="mt-5 text-sm font-bold">Konekt by NexusAI Agency</p>
          <p className="mt-1 max-w-sm text-sm text-[var(--lp-ink-3)]">
            {t(
              "Prototype proposé à la CCI de Saint-Martin. Démonstration sur données fictives.",
              "Prototype proposed to the Saint-Martin Chamber of Commerce. Demo on fictitious data."
            )}
          </p>
        </div>
        <nav className="grid grid-cols-2 gap-8 text-sm md:col-span-7 md:grid-cols-3" aria-label={t("Pied de page", "Footer")}>
          <div>
            <p className="font-bold">{t("Découvrir", "Discover")}</p>
            <ul className="mt-3 space-y-2 text-[var(--lp-ink-3)]">
              <li><a href="#fonctionnement" className="hover:text-white">{t("Comment ça marche", "How it works")}</a></li>
              <li><a href="#organisateurs" className="hover:text-white">{t("Organisateurs", "Organisers")}</a></li>
              <li><a href="#participants" className="hover:text-white">{t("Participants", "Attendees")}</a></li>
            </ul>
          </div>
          <div>
            <p className="font-bold">{t("Démo", "Demo")}</p>
            <ul className="mt-3 space-y-2 text-[var(--lp-ink-3)]">
              <li><Link href={`/e/${DEMO_EVENT_SLUG}`} className="hover:text-white">{t("Appli participant", "Attendee app")}</Link></li>
              <li><Link href="/admin" className="hover:text-white">{t("Tableau de bord", "Dashboard")}</Link></li>
              <li><Link href="/demo" className="hover:text-white">{t("Mode d'emploi de la démo", "Demo guide")}</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-bold">Contact</p>
            <ul className="mt-3 space-y-2 text-[var(--lp-ink-3)]">
              <li><a href="#contact" className="hover:text-white">{t("Demander une démo", "Request a demo")}</a></li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="border-t border-[var(--lp-line)] px-5 py-5 text-center text-xs text-[var(--lp-ink-3)]">© 2026 NexusAI Agency · Konekt</div>
    </footer>
  );
}
