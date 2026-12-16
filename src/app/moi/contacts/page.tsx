"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Icon } from "@/components/icons";
import { Face } from "@/components/app/face";
import { Button, cx, inputCls } from "@/components/ui";
import { vcardOf, type Contact } from "@/lib/account";
import { SECTORS, labelOf } from "@/lib/catalog";
import { useStore, useT } from "@/lib/store";
import { useAccount } from "@/lib/use-account";

/** Carnet de contacts global : tous les matchs et badges scannés, avec fiche, note perso et vCard. */
export default function Contacts() {
  return (
    <Suspense>
      <ContactsInner />
    </Suspense>
  );
}

function ContactsInner() {
  const t = useT();
  const { contacts } = useAccount();
  const params = useSearchParams();
  const [open, setOpen] = useState<string | null>(params.get("c"));
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const list = needle ? contacts.filter((c) => `${c.person.firstName} ${c.person.lastName} ${c.person.company}`.toLowerCase().includes(needle)) : contacts;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/moi" className="inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink">
          <Icon name="back" className="h-4 w-4" /> {t("Accueil", "Home")}
        </Link>
        <h1 className="mt-2">{t("Mes contacts", "My contacts")}</h1>
        <p className="mt-1 text-sm text-ink-2">
          {contacts.length} {t("contacts sur tous tes événements. Tu vois seulement ce que chacun a choisi de partager.", "contacts across all your events. You only see what each person chose to share.")}
        </p>
      </div>
      <input className={cx(inputCls, "h-11 rounded-full px-4")} placeholder={t("Rechercher un nom, une entreprise", "Search a name, a company")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("Rechercher", "Search")} />
      {list.length ? (
        <ul className="space-y-2.5">
          {list.map((c) => (
            <li key={c.key}>
              <ContactCard c={c} open={open === c.key} onToggle={() => setOpen(open === c.key ? null : c.key)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="glass rounded-2xl p-5 text-center text-sm text-ink-3">
          {contacts.length ? t("Aucun résultat.", "No results.") : t("Pas encore de contact. Like des profils ou scanne un badge.", "No contacts yet. Like profiles or scan a badge.")}
        </p>
      )}
    </div>
  );
}

function ContactCard({ c, open, onToggle }: { c: Contact; open: boolean; onToggle: () => void }) {
  const { notes, setNote, lang } = useStore();
  const t = useT();
  const p = c.person;
  const [draft, setDraft] = useState(notes[c.key] ?? "");
  const [saved, setSaved] = useState(false);

  function downloadVcard() {
    const blob = new Blob([vcardOf(p)], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${p.firstName}-${p.lastName}.vcf`.replace(/\s+/g, "-");
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const date = new Date(c.event.date + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className={cx("glass rounded-2xl transition-colors", open && "glow")}>
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 p-3.5 text-left">
        <Face p={p} size={46} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">
            {p.firstName} {p.lastName}
          </span>
          <span className="block truncate text-xs text-ink-3">
            {p.role} · {p.company}
          </span>
        </span>
        <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-bold", c.via === "match" ? "bg-mint text-mint" : "bg-gold-soft text-gold")}>{c.via === "match" ? "Match" : "Scan"}</span>
        <Icon name="chevron" className={cx("h-4 w-4 text-ink-3 transition-transform", open && "rotate-90")} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-line p-4 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="kicker">{t("Rencontré", "Met")}</p>
              <p className="mt-0.5 font-semibold">{c.event.title[lang]}</p>
              <p className="text-ink-3">
                {date}
                {c.at ? ` · ${c.at}` : ""} · {c.via === "match" ? t("like mutuel", "mutual like") : t("badge scanné", "badge scanned")}
              </p>
              {c.events.length > 1 && <p className="mt-1 text-xs text-gold">{t(`Aussi croisé à ${c.events.length - 1} autre(s) événement(s)`, `Also met at ${c.events.length - 1} other event(s)`)}</p>}
            </div>
            <div>
              <p className="kicker">{t("Secteur", "Sector")}</p>
              <p className="mt-0.5">{labelOf(SECTORS, p.sector, lang)}</p>
            </div>
          </div>
          <div>
            <p className="kicker">{t("Coordonnées partagées", "Shared details")}</p>
            <ul className="mt-1 space-y-1 break-all">
              {p.share.email && p.email && (
                <li>
                  <a className="text-mint underline" href={`mailto:${p.email}`}>
                    {p.email}
                  </a>
                </li>
              )}
              {p.share.phone && p.phone && (
                <li>
                  <a className="num text-mint underline" href={`tel:${p.phone.replace(/\s/g, "")}`}>
                    {p.phone}
                  </a>
                </li>
              )}
              {p.share.linkedin && p.linkedin && <li className="text-ink-2">{p.linkedin}</li>}
              {!p.share.email && !p.share.phone && !p.share.linkedin && <li className="text-ink-3">{t("Rien de partagé", "Nothing shared")}</li>}
            </ul>
          </div>
          <label className="block">
            <span className="kicker">{t("Ma note", "My note")}</span>
            <textarea
              className={cx("mt-1 min-h-20 w-full rounded-xl border border-line bg-card p-3 text-sm text-ink outline-none focus:border-leaf")}
              placeholder={t("Ex. veut un devis pour 40 chambres en mars", "E.g. wants a quote for 40 rooms in March")}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setSaved(false);
              }}
              onBlur={() => {
                setNote(c.key, draft);
                setSaved(true);
              }}
            />
            {saved && <span className="text-xs text-mint">{t("Note enregistrée", "Note saved")}</span>}
          </label>
          <Button onClick={downloadVcard} className="w-full">
            <Icon name="download" className="h-4 w-4" /> {t("Ajouter à mes contacts (vCard)", "Add to my contacts (vCard)")}
          </Button>
        </div>
      )}
    </div>
  );
}
