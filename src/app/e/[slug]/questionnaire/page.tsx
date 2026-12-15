"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink, Chip } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

/** Une question par écran : plus simple sur téléphone, debout dans une salle. */
export default function Questionnaire() {
  const { event, me, base, lang, upsertParticipant } = useEventCtx();
  const t = useT();
  const router = useRouter();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>(me?.answers ?? {});

  if (!event) return null;
  if (!me?.profileDone)
    return (
      <div>
        <h1 className="text-2xl font-extrabold">{t("Commence par ton profil", "Start with your profile")}</h1>
        <ButtonLink href={me ? `${base}/profil` : `${base}/connexion`} className="mt-4">
          {t("Continuer", "Continue")}
        </ButtonLink>
      </div>
    );

  const qs = event.questions.filter((x) => !x.themeId || x.themeId === me.themeId);
  if (!qs.length) return null;
  const q = qs[i];
  const cur = answers[q.id] ?? [];
  const pick = (id: string) =>
    setAnswers({ ...answers, [q.id]: q.type === "single" ? [id] : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });

  function next() {
    if (i < qs.length - 1) return setI(i + 1);
    // On ne garde que les réponses du thème choisi.
    const kept = Object.fromEntries(Object.entries(answers).filter(([k]) => qs.some((x) => x.id === k)));
    upsertParticipant({ ...me!, answers: kept, questionnaireDone: true });
    router.push(`${base}/selection`);
  }

  return (
    <div>
      <p className="kicker">{t("Étape 3 sur 3", "Step 3 of 3")}</p>
      <div className="mt-3 grid gap-1" style={{ gridTemplateColumns: `repeat(${qs.length}, 1fr)` }} aria-hidden>
        {qs.map((_, k) => (
          <span key={k} className={k <= i ? "h-1.5 rounded-full bg-brand" : "h-1.5 rounded-full bg-line"} />
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-3">
        {t("Question", "Question")} {i + 1}/{qs.length} · {q.type === "single" ? t("un seul choix", "one choice") : t("plusieurs choix possibles", "several choices")}
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{q.label[lang]}</h1>
      <div className="mt-6 grid gap-2">
        {q.options.map((o) => (
          <Chip key={o.id} active={cur.includes(o.id)} onClick={() => pick(o.id)}>
            <span className="block py-1 text-base">{o.label[lang]}</span>
          </Chip>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-[auto_1fr] gap-3">
        <Button variant="secondary" size="lg" disabled={i === 0} onClick={() => setI(i - 1)}>
          {t("Retour", "Back")}
        </Button>
        <Button size="lg" disabled={!cur.length} onClick={next}>
          {i < qs.length - 1 ? t("Suivant", "Next") : t("Voir ma sélection", "See my shortlist")}
        </Button>
      </div>
    </div>
  );
}
