"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { recapEmail } from "@/lib/emails";
import { useStore, useT } from "@/lib/store";
import type { Client, KEvent, Participant } from "@/lib/types";
import { BASE, STATIC_EXPORT } from "@/lib/base";

export function Emails({ event, client, people }: { event: KEvent; client?: Client; people: Participant[] }) {
  const { lang } = useStore();
  const t = useT();
  const [origin, setOrigin] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- l'origine n'est connue que dans le navigateur
  useEffect(() => setOrigin(location.origin), []);
  const recipients = people.filter((p) => p.checkedIn || event.status !== "live");
  const [selId, setSelId] = useState(recipients[0]?.id ?? "");
  const [status, setStatus] = useState("");

  const contactsOf = (me: Participant) => people.filter((p) => p.id !== me.id && me.likes.includes(p.id) && p.likes.includes(me.id));
  const build = (me: Participant) => recapEmail({ client, event, me, contacts: contactsOf(me), surveyUrl: `${origin}${BASE}/e/${event.slug}/bilan`, lang });
  const sel = people.find((p) => p.id === selId);
  const preview = sel ? build(sel) : null;

  async function sendAll() {
    setStatus(t("Envoi…", "Sending…"));
    const messages = recipients.map((p) => ({ to: p.email, ...build(p) }));
    const res = STATIC_EXPORT
      ? { mode: "demo", total: messages.length, sent: 0, error: undefined }
      : await fetch(`${BASE}/api/emails`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages }) }).then((r) => r.json());
    setStatus(
      res.mode === "demo"
        ? t(`Mode démo : ${res.total} emails prêts, aucun envoyé (clé Resend non configurée).`, `Demo mode: ${res.total} emails ready, none sent (Resend key not set).`)
        : res.error
          ? t(`Refusé : ${res.error}`, `Refused: ${res.error}`)
          : t(`${res.sent}/${res.total} emails envoyés.`, `${res.sent}/${res.total} emails sent.`)
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <aside className="space-y-4 lg:col-span-4">
        <div>
          <p className="kicker">{t("Email récap post-événement", "Post-event recap email")}</p>
          <p className="mt-1 text-sm text-ink-2">
            {t(
              "Chaque participant reçoit ses contacts (uniquement ce que chacun a accepté de partager) et le lien du mini-sondage.",
              "Each attendee gets their contacts (only what each person agreed to share) and the survey link."
            )}
          </p>
        </div>
        <label className="block text-sm">
          <span className="font-medium">{t("Aperçu pour", "Preview for")}</span>
          <select className="mt-1 h-10 w-full border border-line px-2" value={selId} onChange={(e) => setSelId(e.target.value)}>
            {recipients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.firstName} {p.lastName} · {contactsOf(p).length} {t("contacts", "contacts")}
              </option>
            ))}
          </select>
        </label>
        <Button className="w-full" onClick={sendAll} disabled={!recipients.length}>
          {t(`Envoyer à ${recipients.length} participants`, `Send to ${recipients.length} attendees`)}
        </Button>
        {status && <p className="border-l-2 border-brand pl-3 text-sm">{status}</p>}
        <p className="text-xs text-ink-3">{t("Envoi via Resend. Les absents ne reçoivent rien si l'événement est en cours.", "Sent via Resend. No-shows get nothing when the event is live.")}</p>
      </aside>
      <div className="lg:col-span-8">
        {preview && (
          <div className="border border-line">
            <p className="border-b border-line px-4 py-2 text-sm">
              <span className="text-ink-3">{t("Objet", "Subject")} :</span> {preview.subject}
            </p>
            <iframe title={t("Aperçu de l'email", "Email preview")} className="h-[36rem] w-full" srcDoc={preview.html} sandbox="" />
          </div>
        )}
      </div>
    </div>
  );
}
