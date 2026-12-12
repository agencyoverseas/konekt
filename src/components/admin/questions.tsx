"use client";

import { useState } from "react";
import { Button, inputCls } from "@/components/ui";
import { QUESTION_TEMPLATES } from "@/lib/catalog";
import { useStore, useT } from "@/lib/store";
import type { KEvent, Question } from "@/lib/types";

const uid = () => Math.random().toString(36).slice(2, 8);

/** Éditeur de questionnaire : choix unique ou multiple uniquement (les questions ouvertes/IA arrivent en V2). */
export function QuestionsEditor({ event, answered }: { event: KEvent; answered: number }) {
  const { upsertEvent } = useStore();
  const t = useT();
  const [qs, setQs] = useState<Question[]>(event.questions);
  const [saved, setSaved] = useState(false);

  const update = (i: number, q: Question) => {
    setSaved(false);
    setQs(qs.map((x, k) => (k === i ? q : x)));
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= qs.length) return;
    const n = [...qs];
    [n[i], n[j]] = [n[j], n[i]];
    setSaved(false);
    setQs(n);
  };
  const valid = qs.length > 0 && qs.every((q) => q.label.fr.trim() && q.options.length >= 2 && q.options.every((o) => o.label.fr.trim()));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-2">
          {t(`${qs.length} questions · choix unique ou multiple.`, `${qs.length} questions · single or multiple choice.`)}{" "}
          {answered > 0 && <span className="text-warn">{t(`${answered} participants ont déjà répondu : modifier les options peut fausser leurs scores.`, `${answered} attendees already answered: changing options may skew their scores.`)}</span>}
        </p>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQs(structuredClone(QUESTION_TEMPLATES[event.theme]));
              setSaved(false);
            }}
          >
            {t("Recharger le modèle", "Reload template")}
          </Button>
          <Button
            size="sm"
            disabled={!valid}
            onClick={() => {
              upsertEvent({ ...event, questions: qs });
              setSaved(true);
            }}
          >
            {t("Enregistrer", "Save")}
          </Button>
          {saved && <span className="self-center text-sm text-ok">{t("Enregistré", "Saved")}</span>}
        </div>
      </div>

      <ol className="mt-6 space-y-6">
        {qs.map((q, i) => (
          <li key={q.id} className="border border-line">
            <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper-2 px-4 py-2">
              <span className="num text-sm font-semibold">Q{i + 1}</span>
              <select className="h-8 border border-line bg-paper px-2 text-sm" value={q.type} onChange={(e) => update(i, { ...q, type: e.target.value as Question["type"] })} aria-label={t("Type", "Type")}>
                <option value="single">{t("Choix unique", "Single choice")}</option>
                <option value="multiple">{t("Choix multiple", "Multiple choice")}</option>
              </select>
              <span className="ml-auto flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t("Monter", "Move up")}>
                  ↑
                </Button>
                <Button variant="ghost" size="sm" onClick={() => move(i, 1)} disabled={i === qs.length - 1} aria-label={t("Descendre", "Move down")}>
                  ↓
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSaved(false);
                    setQs(qs.filter((_, k) => k !== i));
                  }}
                >
                  {t("Supprimer", "Delete")}
                </Button>
              </span>
            </div>
            <div className="grid gap-3 p-4 md:grid-cols-2">
              <input className={inputCls} value={q.label.fr} placeholder="Question (FR)" onChange={(e) => update(i, { ...q, label: { ...q.label, fr: e.target.value } })} aria-label="Question FR" />
              <input className={inputCls} value={q.label.en} placeholder="Question (EN)" onChange={(e) => update(i, { ...q, label: { ...q.label, en: e.target.value } })} aria-label="Question EN" />
              {q.options.map((o, k) => (
                <div key={o.id} className="grid grid-cols-[1fr_1fr_auto] gap-2 md:col-span-2">
                  <input
                    className={inputCls}
                    value={o.label.fr}
                    placeholder={t("Option (FR)", "Option (FR)")}
                    onChange={(e) => update(i, { ...q, options: q.options.map((x, m) => (m === k ? { ...x, label: { ...x.label, fr: e.target.value } } : x)) })}
                  />
                  <input
                    className={inputCls}
                    value={o.label.en}
                    placeholder={t("Option (EN)", "Option (EN)")}
                    onChange={(e) => update(i, { ...q, options: q.options.map((x, m) => (m === k ? { ...x, label: { ...x.label, en: e.target.value } } : x)) })}
                  />
                  <Button variant="ghost" size="md" disabled={q.options.length <= 2} onClick={() => update(i, { ...q, options: q.options.filter((_, m) => m !== k) })} aria-label={t("Retirer l'option", "Remove option")}>
                    ×
                  </Button>
                </div>
              ))}
              <div className="md:col-span-2">
                <Button variant="secondary" size="sm" onClick={() => update(i, { ...q, options: [...q.options, { id: uid(), label: { fr: "", en: "" } }] })}>
                  {t("Ajouter une option", "Add option")}
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <Button
        variant="secondary"
        className="mt-6"
        onClick={() => {
          setSaved(false);
          setQs([...qs, { id: `q-${uid()}`, type: "single", label: { fr: "", en: "" }, options: [{ id: uid(), label: { fr: "", en: "" } }, { id: uid(), label: { fr: "", en: "" } }] }]);
        }}
      >
        {t("Ajouter une question", "Add question")}
      </Button>
    </div>
  );
}
