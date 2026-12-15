"use client";

import { useState } from "react";
import { Button, inputCls } from "@/components/ui";
import { useStore, useT } from "@/lib/store";
import { THEME_TEMPLATES } from "@/lib/themes";
import type { Question, Theme } from "@/lib/types";

const uid = () => Math.random().toString(36).slice(2, 8);

/**
  Éditeur du questionnaire d'un thème : choix unique ou multiple (questions ouvertes / IA en V2).
  Les événements qui utilisent ce thème reprennent ces questions (voir Réglages de l'événement).
*/
export function QuestionsEditor({
  theme,
  answered,
  readOnly,
}: {
  theme: Theme;
  answered: number;
  readOnly?: boolean;
}) {
  const { upsertTheme, events, upsertEvent, themes } = useStore();
  const t = useT();
  const [qs, setQs] = useState<Question[]>(theme.questions);
  const template = THEME_TEMPLATES.find(
    (x) => x.id === (theme.sourceId ?? theme.id),
  );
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
  const valid =
    qs.length > 0 &&
    qs.every(
      (q) =>
        q.label.fr.trim() &&
        q.options.length >= 2 &&
        q.options.every((o) => o.label.fr.trim()),
    );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-2">
          {t(
            `${qs.length} questions · choix unique ou multiple.`,
            `${qs.length} questions · single or multiple choice.`,
          )}{" "}
          {answered > 0 && (
            <span className="text-warn">
              {t(
                `${answered} participants ont déjà répondu : modifier les options peut fausser leurs scores.`,
                `${answered} attendees already answered: changing options may skew their scores.`,
              )}
            </span>
          )}
        </p>
        {!readOnly && (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={!template}
              onClick={() => {
                if (!template) return;
                // Même structure que le modèle, identifiants propres à ce thème.
                const sfx =
                  theme.id === template.id
                    ? ""
                    : (theme.questions[0]?.id.match(/-[a-z0-9]{4}$/)?.[0] ??
                      "");
                setQs(
                  template.questions.map((q) => ({
                    ...structuredClone(q),
                    id:
                      theme.id === template.id
                        ? q.id
                        : (theme.questions.find(
                            (x) => x.label.fr === q.label.fr,
                          )?.id ?? q.id + sfx),
                    themeId: theme.id,
                  })),
                );
                setSaved(false);
              }}
            >
              {t("Recharger le modèle", "Reload template")}
            </Button>
            <Button
              size="sm"
              disabled={!valid}
              onClick={() => {
                const next = {
                  ...theme,
                  questions: qs.map((q) => ({ ...q, themeId: theme.id })),
                };
                upsertTheme(next);
                // Les événements pas encore commencés reprennent le questionnaire à jour.
                const all = themes.map((x) => (x.id === theme.id ? next : x));
                for (const ev of events)
                  if (
                    ev.themeIds.includes(theme.id) &&
                    (ev.status === "draft" || ev.status === "open")
                  )
                    upsertEvent({
                      ...ev,
                      questions: ev.themeIds.flatMap((id) =>
                        structuredClone(
                          all.find((x) => x.id === id)?.questions ?? [],
                        ),
                      ),
                    });
                setSaved(true);
              }}
            >
              {t("Enregistrer", "Save")}
            </Button>
            {saved && (
              <span className="self-center text-sm text-ok">
                {t("Enregistré", "Saved")}
              </span>
            )}
          </div>
        )}
      </div>

      <fieldset disabled={readOnly} className="disabled:opacity-80">
        <ol className="mt-6 space-y-4">
          {qs.map((q, i) => (
            <li
              key={q.id}
              className="overflow-hidden rounded-2xl border border-line bg-card"
            >
              <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper px-4 py-2">
                <span className="num text-sm font-semibold">Q{i + 1}</span>
                <select
                  className="h-8 rounded-lg border border-line bg-card px-2 text-sm"
                  value={q.type}
                  onChange={(e) =>
                    update(i, {
                      ...q,
                      type: e.target.value as Question["type"],
                    })
                  }
                  aria-label={t("Type", "Type")}
                >
                  <option value="single">
                    {t("Choix unique", "Single choice")}
                  </option>
                  <option value="multiple">
                    {t("Choix multiple", "Multiple choice")}
                  </option>
                </select>
                <span className="ml-auto flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label={t("Monter", "Move up")}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => move(i, 1)}
                    disabled={i === qs.length - 1}
                    aria-label={t("Descendre", "Move down")}
                  >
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
                <input
                  className={inputCls}
                  value={q.label.fr}
                  placeholder="Question (FR)"
                  onChange={(e) =>
                    update(i, {
                      ...q,
                      label: { ...q.label, fr: e.target.value },
                    })
                  }
                  aria-label="Question FR"
                />
                <input
                  className={inputCls}
                  value={q.label.en}
                  placeholder="Question (EN)"
                  onChange={(e) =>
                    update(i, {
                      ...q,
                      label: { ...q.label, en: e.target.value },
                    })
                  }
                  aria-label="Question EN"
                />
                {q.options.map((o, k) => (
                  <div
                    key={o.id}
                    className="grid grid-cols-[1fr_1fr_auto] gap-2 md:col-span-2"
                  >
                    <input
                      className={inputCls}
                      value={o.label.fr}
                      placeholder={t("Option (FR)", "Option (FR)")}
                      onChange={(e) =>
                        update(i, {
                          ...q,
                          options: q.options.map((x, m) =>
                            m === k
                              ? {
                                  ...x,
                                  label: { ...x.label, fr: e.target.value },
                                }
                              : x,
                          ),
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      value={o.label.en}
                      placeholder={t("Option (EN)", "Option (EN)")}
                      onChange={(e) =>
                        update(i, {
                          ...q,
                          options: q.options.map((x, m) =>
                            m === k
                              ? {
                                  ...x,
                                  label: { ...x.label, en: e.target.value },
                                }
                              : x,
                          ),
                        })
                      }
                    />
                    <Button
                      variant="ghost"
                      size="md"
                      disabled={q.options.length <= 2}
                      onClick={() =>
                        update(i, {
                          ...q,
                          options: q.options.filter((_, m) => m !== k),
                        })
                      }
                      aria-label={t("Retirer l'option", "Remove option")}
                    >
                      ×
                    </Button>
                  </div>
                ))}
                <div className="md:col-span-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      update(i, {
                        ...q,
                        options: [
                          ...q.options,
                          { id: uid(), label: { fr: "", en: "" } },
                        ],
                      })
                    }
                  >
                    {t("Ajouter une option", "Add option")}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ol>
        {!readOnly && (
          <Button
            variant="secondary"
            className="mt-6"
            onClick={() => {
              setSaved(false);
              setQs([
                ...qs,
                {
                  id: `q-${uid()}`,
                  themeId: theme.id,
                  type: "single",
                  label: { fr: "", en: "" },
                  options: [
                    { id: uid(), label: { fr: "", en: "" } },
                    { id: uid(), label: { fr: "", en: "" } },
                  ],
                },
              ]);
            }}
          >
            {t("Ajouter une question", "Add question")}
          </Button>
        )}
      </fieldset>
    </div>
  );
}
