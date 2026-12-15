"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { Card, Pill } from "@/components/ui";
import { NEEDS, labelOf } from "@/lib/catalog";
import { useT } from "@/lib/store";
import { themeColor } from "@/lib/themes";
import { CCI_ID, useAdmin } from "@/lib/use-admin";
import type { Theme } from "@/lib/types";

/*
  Bibliothèque de thèmes (questionnaires réutilisables)
  - Modèles NexusAI : modifiables par le super-admin, dupliquables par tous.
  - Copies CCI : la CCI duplique un modèle et l'adapte à son événement, sans toucher au modèle.
*/
export default function ThemesLibrary() {
  const { visibleThemes, role, lang, events, duplicateTheme } = useAdmin();
  const t = useT();
  const router = useRouter();
  const templates = visibleThemes.filter((x) => x.ownerClientId === null);
  const copies = visibleThemes.filter((x) => x.ownerClientId !== null);
  const usedBy = (th: Theme) => events.filter((e) => e.themeIds.includes(th.id));

  const ThemeCard = ({ th }: { th: Theme }) => {
    const editable = role === "superadmin" || th.ownerClientId === CCI_ID;
    return (
      <article className="flex flex-col rounded-2xl border border-line bg-card p-5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ background: themeColor(th) }} />
          <h3 className="flex-1 font-extrabold tracking-tight">{th.name[lang]}</h3>
          {th.ownerClientId ? <Pill tone="gold">{t("Copie CCI", "CCI copy")}</Pill> : <Pill tone="forest">{t("Modèle", "Template")}</Pill>}
        </div>
        <p className="mt-1 text-sm text-ink-2">{th.description[lang]}</p>
        <p className="mt-3 text-xs text-ink-3">
          {t(`${th.questions.length} questions · ${th.needs.length} besoins mis en avant`, `${th.questions.length} questions · ${th.needs.length} highlighted needs`)}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {th.needs.slice(0, 4).map((n) => (
            <span key={n} className="rounded-full bg-paper px-2 py-0.5 text-[11px] font-semibold text-ink-2">
              {labelOf(NEEDS, n, lang)}
            </span>
          ))}
        </div>
        {usedBy(th).length > 0 && <p className="mt-3 text-xs text-ink-3">{t("Utilisé par", "Used by")} : {usedBy(th).map((e) => e.title[lang]).join(", ")}</p>}
        <div className="mt-4 flex gap-2 pt-1">
          <Link href={`/admin/questionnaires/${th.id}`} className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-forest text-sm font-bold text-white hover:bg-forest-2">
            {editable ? t("Modifier", "Edit") : t("Voir", "View")}
          </Link>
          <button
            onClick={() => {
              const c = duplicateTheme(th.id, role === "superadmin" ? null : CCI_ID);
              if (c) router.push(`/admin/questionnaires/${c.id}`);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-bold hover:border-ink-3"
          >
            <Icon name="copy" className="h-4 w-4" /> {t("Dupliquer", "Duplicate")}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Questionnaires & thèmes", "Questionnaires & themes")}</h1>
        <p className="mt-1 max-w-3xl text-sm text-ink-2">
          {t(
            "Un thème = un questionnaire + des besoins/offres + des secteurs. Informatique aujourd'hui, BTP demain : on duplique un modèle, on l'adapte, et la bibliothèque s'enrichit à chaque événement. Un événement peut mélanger plusieurs thèmes : chacun a sa zone de tables.",
            "A theme = a questionnaire + needs/offers + sectors. IT today, construction tomorrow: duplicate a template, adapt it, and the library grows with every event. An event can mix several themes, each with its own table zone."
          )}
        </p>
      </div>
      <section>
        <h2 className="kicker mb-3">{t(`Modèles NexusAI (${templates.length})`, `NexusAI templates (${templates.length})`)}</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {templates.map((th) => (
            <ThemeCard key={th.id} th={th} />
          ))}
        </div>
      </section>
      <section>
        <h2 className="kicker mb-3">{t(`Thèmes des clients (${copies.length})`, `Client themes (${copies.length})`)}</h2>
        {copies.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {copies.map((th) => (
              <ThemeCard key={th.id} th={th} />
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-ink-3">{t("Duplique un modèle pour créer le premier thème du client.", "Duplicate a template to create the client's first theme.")}</p>
          </Card>
        )}
      </section>
    </div>
  );
}
