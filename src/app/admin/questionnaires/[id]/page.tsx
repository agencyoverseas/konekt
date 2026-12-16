"use client";

import { useRouteParam } from "@/lib/route-param";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { QuestionsEditor } from "@/components/admin/questions";
import { Button, Card, Chip, Empty, Field, Pill, inputCls } from "@/components/ui";
import { NEEDS, SECTORS } from "@/lib/catalog";
import { useT } from "@/lib/store";
import { themeColor } from "@/lib/themes";
import { CCI_ID, useAdmin } from "@/lib/use-admin";
import type { Theme } from "@/lib/types";

export default function ThemeEditor() {
  const id = useRouteParam("id", "questionnaires");
  const { themes, role, participants, events, lang, upsertTheme, deleteTheme } = useAdmin();
  const t = useT();
  const router = useRouter();
  const theme = themes.find((x) => x.id === id);
  if (!theme) return <Empty>{t("Thème introuvable.", "Theme not found.")}</Empty>;
  const editable = role === "superadmin" || theme.ownerClientId === CCI_ID;
  const answered = participants.filter((p) => p.themeId === theme.id && p.questionnaireDone).length;
  const used = events.some((e) => e.themeIds.includes(theme.id));
  return (
    <div className="space-y-5">
      <Link href="/admin/questionnaires" className="text-sm font-semibold text-ink-3 hover:text-ink">
        ← {t("Bibliothèque", "Library")}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <span className="h-4 w-4 rounded-full" style={{ background: themeColor(theme) }} />
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{theme.name[lang]}</h1>
        {theme.ownerClientId ? <Pill tone="gold">{t("Copie CCI", "CCI copy")}</Pill> : <Pill tone="forest">{t("Modèle NexusAI", "NexusAI template")}</Pill>}
        {editable && theme.ownerClientId && !used && (
          <Button
            variant="danger"
            size="sm"
            className="ml-auto"
            onClick={() => {
              deleteTheme(theme.id);
              router.push("/admin/questionnaires");
            }}
          >
            {t("Supprimer", "Delete")}
          </Button>
        )}
      </div>
      {!editable && <p className="rounded-xl bg-gold-soft px-4 py-3 text-sm font-semibold text-forest">{t("Modèle NexusAI en lecture seule : duplique-le pour l'adapter à ton événement.", "Read-only NexusAI template: duplicate it to adapt it to your event.")}</p>}
      <ThemeMeta key={theme.id} theme={theme} editable={editable} onSave={upsertTheme} />
      <Card title={t("Questionnaire", "Questionnaire")}>
        <QuestionsEditor key={theme.id} theme={theme} answered={answered} readOnly={!editable} />
      </Card>
    </div>
  );
}

function ThemeMeta({ theme, editable, onSave }: { theme: Theme; editable: boolean; onSave: (t: Theme) => void }) {
  const { lang } = useAdmin();
  const t = useT();
  const [th, setTh] = useState(theme);
  const [saved, setSaved] = useState(false);
  const toggle = (k: "needs" | "sectors", v: string) => {
    setSaved(false);
    setTh({ ...th, [k]: th[k].includes(v) ? th[k].filter((x) => x !== v) : [...th[k], v] });
  };
  return (
    <Card title={t("Description, besoins et secteurs", "Description, needs and sectors")}>
      <fieldset disabled={!editable} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t("Nom (FR)", "Name (FR)")}>
            <input className={inputCls} value={th.name.fr} onChange={(e) => (setSaved(false), setTh({ ...th, name: { ...th.name, fr: e.target.value } }))} />
          </Field>
          <Field label={t("Nom (EN)", "Name (EN)")}>
            <input className={inputCls} value={th.name.en} onChange={(e) => (setSaved(false), setTh({ ...th, name: { ...th.name, en: e.target.value } }))} />
          </Field>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">{t("Besoins / offres mis en avant", "Highlighted needs / offers")}</p>
          <div className="flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <Chip key={n.id} active={th.needs.includes(n.id)} onClick={() => editable && toggle("needs", n.id)}>
                {n.label[lang]}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">{t("Secteurs orientés vers ce thème", "Sectors routed to this theme")}</p>
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((s) => (
              <Chip key={s.id} active={th.sectors.includes(s.id)} onClick={() => editable && toggle("sectors", s.id)}>
                {s.label[lang]}
              </Chip>
            ))}
          </div>
        </div>
        {editable && (
          <div className="flex items-center gap-3">
            <Button
              onClick={() => {
                onSave({ ...th, questions: theme.questions });
                setSaved(true);
              }}
            >
              {t("Enregistrer", "Save")}
            </Button>
            {saved && <span className="text-sm text-ok">{t("Enregistré", "Saved")}</span>}
          </div>
        )}
      </fieldset>
    </Card>
  );
}
