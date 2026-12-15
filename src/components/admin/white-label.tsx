"use client";

import { useState } from "react";
import { BrandScope, Button, Card, Field, Logo, ScoreBadge, inkOn, inputCls } from "@/components/ui";
import { useStore, useT } from "@/lib/store";
import type { Client } from "@/lib/types";

/** Marque blanche : chaque client a son nom, son monogramme (ou logo en V2) et sa couleur. */
export function WhiteLabel() {
  const { clients, upsertClient, role } = useStore();
  const t = useT();
  const [editing, setEditing] = useState<Client>(clients[0]);
  const [saved, setSaved] = useState(false);

  if (role !== "superadmin") return null;

  const set = <K extends keyof Client>(k: K, v: Client[K]) => {
    setSaved(false);
    setEditing({ ...editing, [k]: v });
  };
  const validHex = /^#[0-9a-fA-F]{6}$/.test(editing.color);

  return (
    <Card title={t("Clients & marque blanche (super-admin)", "Clients & white label (super-admin)")}>
      <p className="-mt-2 mb-4 text-sm text-ink-2">{t("La couleur du client remplace seulement l'accent : boutons principaux, scores, puces actives. Le vert, la crème et l'or restent ceux de Konekt.", "The client colour only replaces the accent: main buttons, scores, active chips. Konekt's green, cream and gold stay.")}</p>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <ul className="border-t border-line">
            {clients.map((c) => (
              <li key={c.id}>
                <button onClick={() => setEditing(c)} className={`flex w-full items-center gap-3 border-b border-line py-3 text-left ${editing.id === c.id ? "font-semibold" : "text-ink-2"}`}>
                  <span className="h-4 w-4 rounded-full" style={{ background: c.color }} aria-hidden />
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
          <Button
            variant="secondary"
            className="mt-4 w-full"
            onClick={() => setEditing({ id: `client-${Date.now().toString(36)}`, name: t("Nouveau client", "New client"), shortName: t("Nouveau", "New"), color: "#2F6B3A", logoText: "NC" })}
          >
            {t("Ajouter un client", "Add client")}
          </Button>
        </div>

        <form
          className="space-y-4 lg:col-span-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!validHex) return;
            upsertClient(editing);
            setSaved(true);
          }}
        >
          <Field label={t("Nom complet", "Full name")}>
            <input className={inputCls} value={editing.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label={t("Nom court (en-tête)", "Short name (header)")}>
            <input className={inputCls} value={editing.shortName} onChange={(e) => set("shortName", e.target.value)} />
          </Field>
          <Field label={t("Monogramme", "Monogram")} hint={t("Le logo image arrive en V2 (stockage Supabase).", "Image logo comes in V2 (Supabase storage).")}>
            <input className={inputCls} maxLength={4} value={editing.logoText} onChange={(e) => set("logoText", e.target.value.toUpperCase())} />
          </Field>
          <Field
            label={t("Couleur de marque", "Brand colour")}
            hint={validHex ? t(`Texte posé dessus : ${inkOn(editing.color) === "#ffffff" ? "blanc" : "noir"} (contraste calculé automatiquement).`, `Text on top: ${inkOn(editing.color) === "#ffffff" ? "white" : "black"} (contrast computed automatically).`) : t("Format attendu : #RRGGBB", "Expected format: #RRGGBB")}
          >
            <div className="flex gap-2">
              <input type="color" className="h-10 w-12 rounded-lg border border-line" value={validHex ? editing.color : "#000000"} onChange={(e) => set("color", e.target.value)} aria-label={t("Choisir la couleur", "Pick colour")} />
              <input className={inputCls} value={editing.color} onChange={(e) => set("color", e.target.value)} />
            </div>
          </Field>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={!validHex}>
              {t("Enregistrer", "Save")}
            </Button>
            {saved && <span className="text-sm text-ok">{t("Enregistré", "Saved")}</span>}
          </div>
        </form>

        <div className="lg:col-span-5">
          <p className="kicker">{t("Aperçu participant", "Attendee preview")}</p>
          {validHex && (
            <BrandScope client={editing} className="mt-3 overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="flex h-12 items-center border-b border-line px-4">
                <Logo client={editing} small />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">Sandrine Gumbs</p>
                    <p className="text-sm text-ink-2">Nord Web Studio</p>
                  </div>
                  <ScoreBadge score={82} />
                </div>
                <p className="mt-3 text-sm">
                  <span className="text-brand">■</span> {t("Sandrine propose : site web & digital, ce que tu cherches", "Sandrine offers website & digital, which you need")}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <span className="flex h-10 items-center justify-center rounded-xl border border-line bg-card text-sm font-semibold">{t("Passer", "Skip")}</span>
                  <span className="flex h-10 items-center justify-center rounded-xl bg-brand text-sm font-semibold text-brand-ink">{t("Rencontrer", "Meet")}</span>
                </div>
              </div>
            </BrandScope>
          )}
        </div>
      </div>
    </Card>
  );
}
