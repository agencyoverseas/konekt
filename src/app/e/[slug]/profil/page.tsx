"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink, Chip, Field, inputCls } from "@/components/ui";
import { NEEDS, SECTORS, SIZES } from "@/lib/catalog";
import { themeColor, themeForSector } from "@/lib/themes";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";
import type { Participant } from "@/lib/types";

const MAX_NEEDS = 4;

export default function Profil() {
  const { event, me, base, lang, upsertParticipant, themes } = useEventCtx();
  const t = useT();
  const router = useRouter();
  const [p, setP] = useState<Participant | undefined>(me);
  const [err, setErr] = useState("");

  if (!event) return null;
  if (!p)
    return (
      <div>
        <h1 className="text-2xl font-extrabold">{t("Connecte-toi d'abord", "Sign in first")}</h1>
        <ButtonLink href={`${base}/connexion`} className="mt-4">
          {t("Se connecter", "Sign in")}
        </ButtonLink>
      </div>
    );

  const set = <K extends keyof Participant>(k: K, v: Participant[K]) => setP({ ...p, [k]: v });
  const toggle = (k: "seeking" | "offering", id: string) => {
    const cur = p[k];
    if (cur.includes(id)) set(k, cur.filter((x) => x !== id));
    else if (cur.length < MAX_NEEDS) set(k, [...cur, id]);
  };

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!p) return;
    if (!p.firstName || !p.lastName || !p.company || !p.role || !p.sector || !p.size)
      return setErr(t("Complète les champs marqués d'un astérisque.", "Fill in the fields marked with an asterisk."));
    if (!p.seeking.length || !p.offering.length) return setErr(t("Choisis au moins un « je cherche » et un « je propose ».", "Pick at least one 'looking for' and one 'offering'."));
    const firstTime = !p.profileDone;
    // Changer de thème change de questionnaire : il faudra y répondre.
    const themeChanged = me?.themeId !== p.themeId && me?.questionnaireDone;
    upsertParticipant({ ...p, profileDone: true, questionnaireDone: themeChanged ? false : p.questionnaireDone });
    if (themeChanged) return router.push(`${base}/questionnaire`);
    router.push(firstTime || !p.questionnaireDone ? `${base}/questionnaire` : `${base}/selection`);
  }

  return (
    <form onSubmit={save} className="space-y-8" noValidate>
      <div>
        {!p.profileDone && <p className="kicker">{t("Étape 2 sur 3", "Step 2 of 3")}</p>}
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{t("Ton profil", "Your profile")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Visible par les autres participants de l'événement.", "Visible to the other attendees of this event.")}</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label={t("Prénom *", "First name *")}>
          <input className={inputCls} autoComplete="given-name" value={p.firstName} onChange={(e) => set("firstName", e.target.value)} />
        </Field>
        <Field label={t("Nom *", "Last name *")}>
          <input className={inputCls} autoComplete="family-name" value={p.lastName} onChange={(e) => set("lastName", e.target.value)} />
        </Field>
        <Field label={t("Entreprise *", "Company *")}>
          <input className={inputCls} autoComplete="organization" value={p.company} onChange={(e) => set("company", e.target.value)} />
        </Field>
        <Field label={t("Poste *", "Job title *")}>
          <input className={inputCls} autoComplete="organization-title" value={p.role} onChange={(e) => set("role", e.target.value)} />
        </Field>
        <Field label={t("Secteur *", "Sector *")}>
          <select className={inputCls} value={p.sector} onChange={(e) => setP({ ...p, sector: e.target.value, themeId: e.target.value ? themeForSector(e.target.value, event.themeIds, themes) : p.themeId })}>
            <option value="">—</option>
            {SECTORS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label[lang]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("Taille *", "Size *")}>
          <select className={inputCls} value={p.size} onChange={(e) => set("size", e.target.value)}>
            <option value="">—</option>
            {SIZES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label[lang]}
              </option>
            ))}
          </select>
        </Field>
      </section>

      {event.themeIds.length > 1 && (
        <section>
          <h2 className="font-bold">{t("Ta zone de tables", "Your table zone")}</h2>
          <p className="text-xs text-ink-3">{t("L'événement mélange plusieurs thèmes : tu seras placé avec les participants du tien. Proposé selon ton secteur.", "The event mixes several themes: you'll sit with attendees of yours. Suggested from your sector.")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {event.themeIds.map((id) => {
              const th = themes.find((x) => x.id === id);
              return (
                <Chip key={id} active={p.themeId === id} onClick={() => set("themeId", id)}>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: themeColor(th) }} />
                  {th?.name[lang]}
                </Chip>
              );
            })}
          </div>
        </section>
      )}

      {(["seeking", "offering"] as const).map((k) => (
        <section key={k}>
          <h2 className="font-bold">{k === "seeking" ? t("Je cherche", "I'm looking for") : t("Je propose", "I offer")}</h2>
          <p className="text-xs text-ink-3">
            {t(`Jusqu'à ${MAX_NEEDS} choix.`, `Up to ${MAX_NEEDS} choices.`)} <span className="num">{p[k].length}/{MAX_NEEDS}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {NEEDS.map((n) => (
              <Chip key={n.id} active={p[k].includes(n.id)} onClick={() => toggle(k, n.id)}>
                {n.label[lang]}
              </Chip>
            ))}
          </div>
        </section>
      ))}

      <section>
        <h2 className="font-bold">{t("Coordonnées", "Contact details")}</h2>
        <p className="text-xs text-ink-3">{t("Coche ce que tes matchs pourront voir. Rien n'est public.", "Tick what your matches can see. Nothing is public.")}</p>
        <div className="mt-3 space-y-3">
          {(
            [
              ["email", t("Email", "Email"), "email"],
              ["phone", t("Téléphone", "Phone"), "tel"],
              ["linkedin", "LinkedIn", "url"],
            ] as const
          ).map(([k, label, type]) => (
            <div key={k} className="grid grid-cols-[1fr_auto] items-end gap-3">
              <Field label={label}>
                <input className={inputCls} type={type} value={p[k]} onChange={(e) => set(k, e.target.value)} />
              </Field>
              <label className="flex h-10 items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-[var(--brand)]" checked={p.share[k]} onChange={(e) => set("share", { ...p.share, [k]: e.target.checked })} />
                {t("Partager", "Share")}
              </label>
            </div>
          ))}
        </div>
      </section>

      {err && <p className="text-sm text-bad" role="alert">{err}</p>}
      <Button type="submit" size="lg" className="w-full">
        {p.profileDone ? t("Enregistrer", "Save") : t("Continuer", "Continue")}
      </Button>
    </form>
  );
}
