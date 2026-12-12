import type { Client, KEvent, Lang, Participant } from "./types";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Email récap envoyé après l'événement : contacts des matchs (selon leur consentement) + lien vers le sondage. */
export function recapEmail(opts: { client?: Client; event: KEvent; me: Participant; contacts: Participant[]; surveyUrl: string; lang: Lang }) {
  const { client, event, me, contacts, surveyUrl, lang } = opts;
  const fr = lang === "fr";
  const color = client?.color ?? "#0b5cad";
  const subject = fr ? `Vos contacts : ${event.title.fr}` : `Your contacts: ${event.title.en}`;
  const rows = contacts
    .map((c) => {
      const info = [c.share.email && c.email, c.share.phone && c.phone, c.share.linkedin && c.linkedin].filter(Boolean).map((x) => esc(String(x))).join("<br>");
      return `<tr><td style="padding:10px 0;border-bottom:1px solid #e3e4e6;vertical-align:top"><strong>${esc(c.firstName)} ${esc(c.lastName)}</strong><br><span style="color:#6b7078">${esc(c.role)}, ${esc(c.company)}</span></td><td style="padding:10px 0 10px 16px;border-bottom:1px solid #e3e4e6;vertical-align:top">${info || "—"}</td></tr>`;
    })
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#f5f5f4;font-family:Helvetica,Arial,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-top:4px solid ${color}">
<tr><td style="padding:24px 28px">
<p style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6b7078">${esc(client?.name ?? "Konekt")}</p>
<h1 style="margin:8px 0 0;font-size:22px">${fr ? `Merci ${esc(me.firstName)} !` : `Thank you ${esc(me.firstName)}!`}</h1>
<p style="margin:8px 0 0;font-size:14px;color:#4b4f56">${fr ? `Voici les ${contacts.length} contacts échangés lors de « ${esc(event.title.fr)} ».` : `Here are the ${contacts.length} contacts you exchanged at "${esc(event.title.en)}".`}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;border-top:2px solid #111;font-size:14px">${rows}</table>
<p style="margin:24px 0 0"><a href="${esc(surveyUrl)}" style="display:inline-block;background:${color};color:#fff;padding:12px 18px;text-decoration:none;font-weight:600;font-size:14px">${fr ? "Donner mon avis (30 s)" : "Give feedback (30 s)"}</a></p>
<p style="margin:24px 0 0;font-size:12px;color:#6b7078">${fr ? "Seules les coordonnées que chacun a choisi de partager apparaissent ici." : "Only the details each person chose to share appear here."}</p>
</td></tr></table>
<p style="font-size:11px;color:#6b7078">Konekt · NexusAI</p>
</td></tr></table></body></html>`;
  return { subject, html };
}
