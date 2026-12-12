import { Resend } from "resend";

/*
  Envoi d'emails (récap post-événement, un message personnalisé par participant) via Resend.
  - Sans RESEND_API_KEY : mode démo, rien n'est envoyé.
  - Avec la clé : l'appel doit porter l'en-tête x-konekt-admin = KONEKT_ADMIN_TOKEN,
    pour que la route ne serve pas de relais d'envoi ouvert. En V1, ce contrôle passera par la session Supabase admin.
*/
type Msg = { to: string; subject: string; html: string };

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { messages?: Msg[] } | null;
  const messages = body?.messages ?? [];
  if (!messages.length || messages.some((m) => !m.to || !m.subject || !m.html)) return Response.json({ error: "messages[] avec to, subject et html requis" }, { status: 400 });
  if (messages.length > 250) return Response.json({ error: "250 messages max par appel" }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ mode: "demo", sent: 0, total: messages.length });

  const token = process.env.KONEKT_ADMIN_TOKEN;
  if (!token || req.headers.get("x-konekt-admin") !== token) return Response.json({ error: "non autorisé" }, { status: 401 });

  const resend = new Resend(key);
  const from = process.env.EMAIL_FROM ?? "Konekt <onboarding@resend.dev>";
  // Resend accepte jusqu'à 100 emails par appel batch.
  let sent = 0;
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100).map((m) => ({ from, to: m.to, subject: m.subject, html: m.html }));
    const { data, error } = await resend.batch.send(chunk);
    if (!error) sent += data?.data?.length ?? chunk.length;
  }
  return Response.json({ mode: "live", sent, total: messages.length });
}
