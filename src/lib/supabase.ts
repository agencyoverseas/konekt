"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/*
  Connexion Supabase (optionnelle dans le prototype).
  Renseigne NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY pour activer
  le vrai lien magique par email. Sans ces variables, la démo tourne en local.
*/
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;
export function supabase() {
  if (!url || !anon) return null;
  client ??= createClient(url, anon);
  return client;
}

export const isLive = () => Boolean(url && anon);

export async function sendMagicLink(email: string, redirectTo: string): Promise<"demo" | "real" | "error"> {
  const sb = supabase();
  if (!sb) return "demo";
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
  return error ? "error" : "real";
}
