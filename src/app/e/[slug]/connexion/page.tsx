"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field, inputCls } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";
import { sendMagicLink } from "@/lib/supabase";
import { BASE } from "@/lib/base";

/*
  Connexion par lien magique.
  - Si Supabase est configuré (variables d'environnement), on envoie un vrai lien par email.
  - Sinon (démo), on affiche le lien à l'écran : un clic simule l'ouverture de l'email.
*/
export default function Connexion() {
  const { event, base, joinEvent, enterAsDemoAccount } = useEventCtx();
  const t = useT();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<"demo" | "real" | null>(null);
  const [err, setErr] = useState("");
  const [consent, setConsent] = useState(false);

  if (!event) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr(t("Adresse email invalide.", "Invalid email address."));
    if (!consent) return setErr(t("Merci d'accepter le traitement de tes données.", "Please accept the processing of your data."));
    const res = await sendMagicLink(email, `${location.origin}${BASE}${base}/profil`);
    if (res === "error") return setErr(t("Envoi impossible, réessaie.", "Could not send, try again."));
    setSent(res);
  }

  function openDemoLink() {
    joinEvent(event!.id, email);
    router.push(`${base}/profil`);
  }

  function demoPersona() {
    // Profil démo : inscrit à cet événement, à l'atelier IA de janvier et à une matinale passée.
    enterAsDemoAccount();
    router.push("/moi");
  }

  if (sent)
    return (
      <div>
        <p className="kicker">{t("Étape 1 sur 3", "Step 1 of 3")}</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{t("Vérifie ta boîte mail", "Check your inbox")}</h1>
        <p className="mt-2 text-sm text-ink-2">
          {t("Un lien de connexion a été envoyé à", "A sign-in link was sent to")} <strong>{email}</strong>. {t("Il est valable 1 heure.", "It is valid for 1 hour.")}
        </p>
        {sent === "demo" && (
          <div className="mt-6 rounded-2xl border border-line bg-gold-soft/60 p-4">
            <p className="kicker">{t("Mode démo", "Demo mode")}</p>
            <p className="mt-1 text-sm text-ink-2">{t("Aucun email n'est envoyé en démo. Ce bouton simule le clic sur le lien reçu.", "No email is sent in demo mode. This button simulates clicking the link.")}</p>
            <Button className="mt-3 w-full" onClick={openDemoLink}>
              {t("Ouvrir le lien magique", "Open the magic link")}
            </Button>
          </div>
        )}
      </div>
    );

  return (
    <div>
      <p className="kicker">{t("Étape 1 sur 3", "Step 1 of 3")}</p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{t("Ton email, et c'est parti", "Your email, and you're in")}</h1>
      <p className="mt-2 text-sm text-ink-2">{t("Pas de mot de passe : tu reçois un lien de connexion.", "No password: you get a sign-in link.")}</p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <Field label={t("Email professionnel", "Work email")}>
          <input className={inputCls} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom@entreprise.com" />
        </Field>
        <label className="flex items-start gap-3 text-sm text-ink-2">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--brand)]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            {t(
              "J'accepte que mes réponses servent à me proposer des rencontres pendant cet événement. Mes coordonnées ne sont transmises qu'à mes matchs, selon mes choix. Suppression sur simple demande.",
              "I agree that my answers are used to suggest meetings at this event. My contact details only go to my matches, as I choose. Deletion on request."
            )}
          </span>
        </label>
        {err && <p className="text-sm text-bad" role="alert">{err}</p>}
        <Button type="submit" size="lg" className="w-full">
          {t("Recevoir mon lien", "Send my link")}
        </Button>
      </form>
      <div className="mt-10 border-t border-line pt-4">
        <p className="text-sm text-ink-3">{t("Pour la présentation :", "For the presentation:")}</p>
        <Button variant="secondary" className="mt-2 w-full" onClick={demoPersona}>
          {t("Entrer avec un profil déjà rempli", "Enter with a pre-filled profile")}
        </Button>
      </div>
    </div>
  );
}
