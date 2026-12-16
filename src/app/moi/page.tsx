"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";
import { Face } from "@/components/app/face";
import { Button, ButtonLink, cx } from "@/components/ui";
import { daysUntil, isPast, networkBySector, type Activity } from "@/lib/account";
import { asset } from "@/lib/base";
import { DEMO_EVENT_SLUG } from "@/lib/demo";
import { addMinutes } from "@/lib/matching";
import { roundIndex } from "@/lib/metrics";
import { useStore, useT } from "@/lib/store";
import { planOf } from "@/lib/tables";
import { useAccount } from "@/lib/use-account";
import type { KEvent, Lang } from "@/lib/types";

const RING = ["#4fe3a8", "#2bb585", "#d9b974", "#8fd9bb", "#3d6f5c"];

/*
  Accueil perso, construit comme la référence bancaire :
  salutation + carte 3D, grande carte de l'événement (compte à rebours, puis ma table le jour J),
  4 raccourcis ronds, anneau « mon réseau », mes événements, activité récente.
*/
export default function MoiHome() {
  const { events, participants, clients, lang, enterAsDemoAccount } = useStore();
  const t = useT();
  const router = useRouter();
  const { hasAccount, profile, focus, contacts, activity, records, day } = useAccount();
  const ring = useMemo(() => networkBySector(contacts, lang), [contacts, lang]);

  if (!hasAccount || !profile)
    return (
      <div className="rise">
        <p className="kicker">{t("Bienvenue", "Welcome")}</p>
        <h1 className="mt-2 text-[2.6rem]">{t("Ton réseau d'affaires, dans ta poche.", "Your business network, in your pocket.")}</h1>
        <p className="mt-3 text-ink-2">{t("Scanne le QR code de ton événement pour t'inscrire. Ton compte Konekt garde tes contacts d'un événement à l'autre.", "Scan your event's QR code to register. Your Konekt account keeps your contacts from one event to the next.")}</p>
        <div className="relative mx-auto mt-8 max-w-sm">
          <Scene />
        </div>
        <div className="mt-8 grid gap-3">
          <ButtonLink href={`/e/${DEMO_EVENT_SLUG}`} size="lg">
            {t("Rejoindre les Rencontres d'affaires", "Join the Business Meetings")}
          </ButtonLink>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              enterAsDemoAccount();
              router.refresh();
            }}
          >
            {t("Entrer avec le profil démo", "Enter with the demo profile")}
          </Button>
        </div>
      </div>
    );

  const hour = new Date().getHours();
  const hello = hour < 5 || hour >= 18 ? t("Bonsoir", "Good evening") : t("Bonjour", "Good morning");
  const total = ring.reduce((s, r) => s + r.n, 0);
  const upcoming = records.map((r) => events.find((e) => e.id === r.eventId)).filter((e): e is KEvent => !!e && !isPast(e, day));
  const past = records.length - upcoming.length;

  return (
    <div className="space-y-6">
      {/* Salutation + carte KONEKT flottante */}
      <section className="rise relative grid grid-cols-[1fr_auto] items-center gap-2">
        <div className="min-w-0">
          <p className="text-ink-2">{hello},</p>
          <h1 className="mt-0.5 flex items-center gap-2 text-[2.5rem]">
            <span className="truncate">{profile.firstName || t("bienvenue", "welcome")}</span>
            <Icon name="spark" className="h-5 w-5 shrink-0 text-mint" />
          </h1>
          <p className="mt-2 max-w-[14rem] text-sm text-ink-2">{t("Ton réseau d'affaires, un événement après l'autre.", "Your business network, one event after another.")}</p>
        </div>
        <Link href="/moi/carte" aria-label={t("Ma carte de visite", "My business card")} className="-mr-6 w-44 sm:w-52">
          <Scene small />
        </Link>
      </section>

      {focus && renderHero(focus)}

      {/* Raccourcis */}
      <section className="rise grid grid-cols-4 gap-2.5" style={{ animationDelay: "80ms" }} aria-label={t("Raccourcis", "Shortcuts")}>
        {(
          [
            ["/moi/scan?tab=scan", "scan", t("Scanner", "Scan")],
            ["/moi/contacts", "book", t("Contacts", "Contacts")],
            ["/moi/carte", "share", t("Partager", "Share")],
            [focus ? `/e/${focus.slug}/infos` : "/moi/evenements", "help", t("Aide", "Help")],
          ] as [string, IconName, string][]
        ).map(([href, icon, label]) => (
          <Link key={href} href={href} className="glass flex flex-col items-center gap-2 rounded-2xl py-3.5 text-xs font-semibold text-ink transition-transform hover:-translate-y-0.5">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(79,227,168,0.3)] bg-[radial-gradient(circle_at_30%_25%,rgba(79,227,168,0.22),rgba(79,227,168,0.04))] text-mint">
              <Icon name={icon} />
            </span>
            {label}
          </Link>
        ))}
      </section>

      {/* Mon réseau (anneau par secteur) */}
      <section className="glass rise rounded-3xl p-5" style={{ animationDelay: "140ms" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-bold">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-mint text-mint">
              <Icon name="reports" className="h-4 w-4" />
            </span>
            {t("Mon réseau", "My network")}
          </h2>
          <span className="rounded-full border border-line px-3 py-1 text-xs text-ink-2">
            {records.length} {t("événements", "events")}
          </span>
        </div>
        {total ? (
          <div className="mt-4 grid grid-cols-[8.5rem_1fr] items-center gap-4">
            <Ring parts={ring.map((r) => r.n)} total={total} label={t("contacts", "contacts")} />
            <ul className="space-y-2 text-sm">
              {ring.map((r, i) => (
                <li key={r.id} className="grid grid-cols-[0.6rem_1fr_auto] items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: RING[i % RING.length] }} />
                  <span className="truncate text-ink-2">{r.label}</span>
                  <span className="num font-semibold">{r.n}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-3">{t("Tes matchs et les badges que tu scannes apparaîtront ici, par secteur.", "Your matches and the badges you scan will show here, by sector.")}</p>
        )}
      </section>

      {/* Mes événements */}
      <Link href="/moi/evenements" className="glass rise flex items-center gap-4 rounded-3xl p-4" style={{ animationDelay: "180ms" }}>
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[rgba(217,185,116,0.35)] bg-gold-soft text-gold">
          <Icon name="calendar" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{t("Mes événements", "My events")}</span>
          <span className="block truncate text-sm text-ink-2">
            {upcoming.length} {t("à venir", "upcoming")} · {past} {t("passé(s)", "past")} · {t("découvre les prochains", "discover what's next")}
          </span>
        </span>
        <span className="inline-flex h-9 items-center gap-1 rounded-full bg-gradient-to-b from-[#ecd49a] to-[#b8954f] px-3.5 text-sm font-bold text-[#17120a]">
          {t("Voir", "View")} <Icon name="chevron" className="h-4 w-4" />
        </span>
      </Link>

      {/* Activité récente */}
      <section className="glass rise rounded-3xl p-5" style={{ animationDelay: "220ms" }}>
        <div className="flex items-center justify-between">
          <h2 className="font-bold">{t("Activité récente", "Recent activity")}</h2>
          <Link href="/moi/contacts" className="flex items-center gap-1 text-sm font-semibold text-mint">
            {t("Tout voir", "See all")} <Icon name="chevron" className="h-4 w-4" />
          </Link>
        </div>
        {activity.length ? (
          <ul className="mt-3 divide-y divide-[var(--line)]">
            {activity.slice(0, 6).map((a) => (
              <ActivityRow key={a.key} a={a} lang={lang} />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-3">{t("Rien pour l'instant.", "Nothing yet.")}</p>
        )}
      </section>

      <p className="flex items-center justify-center gap-2 pt-2 text-xs text-ink-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/brand/konekt-tile.png")} alt="" className="h-4 w-4 rounded" /> Konekt by NexusAI Agency
      </p>
    </div>
  );

  /* Grande carte : compte à rebours avant l'événement, ma table et l'heure le jour J. */
  function renderHero(event: KEvent) {
    const client = clients.find((c) => c.id === event.clientId);
    const me = records.find((r) => r.eventId === event.id);
    const people = participants.filter((p) => p.eventId === event.id);
    const live = event.status === "live";
    const closed = isPast(event, day);
    const onboarded = me?.profileDone && me?.questionnaireDone;
    let big = "";
    let bigLabel = "";
    let line = "";
    let href = `/e/${event.slug}`;
    if (live && event.format === "tables" && me?.checkedIn) {
      const r = roundIndex(event);
      const table = planOf(event, people)[r]?.find((x) => x.members.includes(me.id));
      big = table ? String(table.table) : "—";
      bigLabel = t("Table", "Table");
      const start = addMinutes(event.startTime, r * event.roundMinutes);
      line = t(`Tour ${r + 1} sur ${event.rounds} · ${start} → ${addMinutes(start, event.roundMinutes)}`, `Round ${r + 1} of ${event.rounds} · ${start} → ${addMinutes(start, event.roundMinutes)}`);
      href = `/e/${event.slug}/programme`;
    } else if (live) {
      big = me?.checkedIn ? "✓" : "QR";
      bigLabel = me?.checkedIn ? t("Présent", "Checked in") : t("Accueil", "Desk");
      line = me?.checkedIn ? t("Ton programme est prêt", "Your schedule is ready") : t("Montre ton badge à l'accueil", "Show your badge at the desk");
      href = me?.checkedIn ? `/e/${event.slug}/programme` : "/moi/scan";
    } else if (!closed) {
      const d = daysUntil(event.date, day);
      big = d <= 0 ? t("J", "D") : `J-${d}`;
      if (lang === "en") big = d <= 0 ? "D-day" : `${d}d`;
      bigLabel = t("avant le jour J", "to go");
      line = `${new Date(event.date + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long" })} · ${event.startTime}`;
      href = onboarded ? `/e/${event.slug}/selection` : `/e/${event.slug}`;
    } else {
      big = String(contacts.filter((c) => c.events.includes(event)).length);
      bigLabel = t("contacts", "contacts");
      line = t("Événement terminé · ton bilan", "Event over · your recap");
      href = `/e/${event.slug}/bilan`;
    }
    return (
      <Link href={href} className="glass glow rise relative block overflow-hidden rounded-3xl p-5" style={{ animationDelay: "40ms" }}>
        <span aria-hidden className="pointer-events-none absolute -right-10 -bottom-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(79,227,168,0.25),transparent_65%)]" />
        <div className="relative flex items-center justify-between gap-3">
          <span className="text-sm text-ink-2">{live ? t("Événement en cours", "Live event") : closed ? t("Dernier événement", "Last event") : t("Prochain événement", "Next event")}</span>
          {live ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(79,227,168,0.4)] px-2.5 py-1 text-xs font-bold text-mint">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--mint-ink)]" /> {t("En direct", "Live")}
            </span>
          ) : (
            <span className="rounded-full border border-line px-2.5 py-1 text-xs text-ink-2">{client?.shortName}</span>
          )}
        </div>
        <div className="relative mt-3 flex items-end gap-4">
          <div>
            <p className="serif text-[3.4rem] leading-[0.9] text-ink">{big}</p>
            <p className="mt-1 text-xs tracking-wider text-ink-3 uppercase">{bigLabel}</p>
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <p className="truncate font-bold">{event.title[lang]}</p>
            <p className="truncate text-sm text-ink-2">{line}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-3">
              <Icon name="pin" className="h-3.5 w-3.5 shrink-0" /> {event.venue || "—"} · {t("par", "by")} {client?.name}
            </p>
          </div>
        </div>
        {!closed && !onboarded && (
          <p className="relative mt-4 rounded-xl bg-gold-soft px-3 py-2 text-sm font-semibold text-gold">{t("Termine ton inscription pour voir ta sélection →", "Finish registering to see your shortlist →")}</p>
        )}
        {(live || onboarded) && !closed && (
          <span className="relative mt-4 inline-flex items-center gap-1 text-sm font-semibold text-gold">
            {live && !me?.checkedIn
              ? t("Afficher mon badge", "Show my badge")
              : live && event.format === "tables"
                ? t("Voir ma table, mes voisins et le plan", "See my table, neighbours and map")
                : live
                  ? t("Voir mon programme", "See my schedule")
                  : t("Voir ma sélection", "See my shortlist")} <Icon name="chevron" className="h-4 w-4" />
          </span>
        )}
      </Link>
    );
  }
}

/** Anneau menthe : contacts par secteur, total au centre. */
function Ring({ parts, total, label }: { parts: number[]; total: number; label: string }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  const lens = parts.map((n) => (n / total) * C);
  const offs = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <div className="relative h-[8.5rem] w-[8.5rem]">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="64" cy="64" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
        {lens.map((len, i) => (
            <circle
              key={i}
              className="ring-in"
              cx="64"
              cy="64"
              r={R}
              fill="none"
              stroke={RING[i % RING.length]}
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, len - 2)} ${C}`}
              strokeDashoffset={-offs[i]}
              style={{ filter: i === 0 ? "drop-shadow(0 0 6px rgba(79,227,168,0.6))" : undefined, animationDelay: `${i * 90}ms` }}
            />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="serif num text-4xl leading-none">{total}</span>
        <span className="text-xs text-ink-3">{label}</span>
      </div>
    </div>
  );
}

function ActivityRow({ a, lang }: { a: Activity; lang: Lang }) {
  const fr = lang === "fr";
  const when = a.at && a.at !== "99:99" ? `${new Date(a.date + "T12:00:00").toLocaleDateString(fr ? "fr-FR" : "en-GB", { day: "numeric", month: "short" })} · ${a.at}` : a.event.title[lang];
  if (a.kind === "match" || a.kind === "scan")
    return (
      <li>
        <Link href={`/moi/contacts?c=${encodeURIComponent((a.person.email || a.person.id).toLowerCase())}`} className="flex items-center gap-3 py-3">
          <Face p={a.person} size={42} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">
              {a.person.firstName} {a.person.lastName}
            </span>
            <span className="block truncate text-xs text-ink-3">
              {a.person.company} · {when}
            </span>
          </span>
          <span className={cx("text-sm font-bold", a.kind === "match" ? "text-mint" : "text-gold")}>{a.kind === "match" ? (fr ? "+ Match" : "+ Match") : fr ? "+ Scan" : "+ Scan"}</span>
          <Icon name="chevron" className="h-4 w-4 text-ink-3" />
        </Link>
      </li>
    );
  if (a.kind === "likes")
    return (
      <li>
        <Link href={`/e/${a.event.slug}/selection`} className="flex items-center gap-3 py-3">
          <span className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-mint text-mint">
            <Icon name="matches" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{fr ? `${a.count} personne${a.count > 1 ? "s" : ""} s'intéresse${a.count > 1 ? "nt" : ""} à toi` : `${a.count} ${a.count > 1 ? "people are" : "person is"} interested in you`}</span>
            <span className="block truncate text-xs text-ink-3">{fr ? "Continue ta sélection pour savoir qui" : "Keep swiping to find out who"} · {a.event.title[lang]}</span>
          </span>
          <Icon name="chevron" className="h-4 w-4 text-ink-3" />
        </Link>
      </li>
    );
  return (
    <li className="flex items-start gap-3 py-3">
      <span className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-[rgba(217,185,116,0.35)] bg-gold-soft text-gold">
        <Icon name={a.auto ? "clock" : "bell"} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{a.text}</span>
        <span className="block truncate text-xs text-ink-3">
          {a.auto ? (fr ? "Planning" : "Schedule") : fr ? "Annonce de l'organisateur" : "Organiser announcement"} · {when}
        </span>
      </span>
    </li>
  );
}

/** Visuel 3D : carte KONEKT sur cristaux émeraude (image), avec repli en carte dessinée. */
function Scene({ small }: { small?: boolean }) {
  return (
    <div className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/app/konekt-card-3d.webp")} alt="" className={cx("w-full select-none [mask-image:radial-gradient(closest-side,black_62%,transparent)]", small && "scale-125")} draggable={false} />
    </div>
  );
}

