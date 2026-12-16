"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Face } from "@/components/app/face";
import { Button, LangSwitch, cx } from "@/components/ui";
import { NEEDS, SECTORS, labelOf } from "@/lib/catalog";
import { useStore, useT } from "@/lib/store";
import { useAccount } from "@/lib/use-account";
import type { ShareSettings } from "@/lib/types";

/** Photo réduite à 256 px (JPEG) avant d'être gardée : légère pour le stockage local. */
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = 256;
      const c = document.createElement("canvas");
      c.width = s;
      c.height = s;
      const ctx = c.getContext("2d")!;
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, s, s);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/** Profil : ma fiche, ma photo, ce que je partage, la langue, et la suppression du compte (RGPD). */
export default function MonProfil() {
  const { lang, updateAccount, deleteAccount } = useStore();
  const t = useT();
  const router = useRouter();
  const { profile, focus, records } = useAccount();
  const file = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState(false);
  if (!profile)
    return (
      <div>
        <h1>{t("Pas encore de compte", "No account yet")}</h1>
        <Link href="/moi" className="mt-4 inline-block text-gold underline">
          {t("Commencer", "Get started")}
        </Link>
      </div>
    );
  const share = profile.share;
  const setShare = (k: keyof ShareSettings) => updateAccount({ share: { ...share, [k]: !share[k] } });
  const editHref = `/e/${(focus ?? undefined)?.slug ?? ""}/profil`;

  return (
    <div className="space-y-6">
      <section className="glass glow rise flex items-center gap-4 rounded-3xl p-5">
        <div className="relative">
          <Face p={profile} size={76} />
          <button
            onClick={() => file.current?.click()}
            aria-label={t("Changer ma photo", "Change my photo")}
            className="absolute -right-1 -bottom-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-[#ecd49a] to-[#b8954f] text-[#17120a] ring-4 ring-[#071a13]"
          >
            <Icon name="camera" className="h-4 w-4" />
          </button>
          <input
            ref={file}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) updateAccount({ photo: await shrink(f) });
              e.target.value = "";
            }}
          />
        </div>
        <div className="min-w-0">
          <p className="serif truncate text-3xl leading-none">
            {profile.firstName} {profile.lastName}
          </p>
          <p className="mt-1 truncate text-sm text-ink-2">
            {profile.role} · {profile.company}
          </p>
          <p className="truncate text-xs text-ink-3">{labelOf(SECTORS, profile.sector, lang)}</p>
          {profile.photo && (
            <button onClick={() => updateAccount({ photo: null })} className="mt-1 text-xs text-ink-3 underline">
              {t("Retirer la photo", "Remove photo")}
            </button>
          )}
        </div>
      </section>

      <section className="glass rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">{t("Ma fiche", "My profile")}</h2>
          {focus && (
            <Link href={editHref} className="text-sm font-semibold text-gold">
              {t("Modifier", "Edit")}
            </Link>
          )}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="kicker">{t("Je cherche", "Looking for")}</p>
            <ul className="mt-1 space-y-0.5">
              {profile.seeking.map((x) => (
                <li key={x}>{labelOf(NEEDS, x, lang)}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="kicker">{t("Je propose", "Offering")}</p>
            <ul className="mt-1 space-y-0.5">
              {profile.offering.map((x) => (
                <li key={x} className="text-mint">
                  {labelOf(NEEDS, x, lang)}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-3">{t(`Fiche reprise sur tes ${records.length} inscriptions.`, `Profile reused across your ${records.length} registrations.`)}</p>
      </section>

      <section className="glass rounded-3xl p-5">
        <h2 className="font-bold">{t("Ce que je partage à mes contacts", "What I share with my contacts")}</h2>
        <p className="mt-1 text-xs text-ink-3">{t("Seulement avec tes matchs et les personnes dont tu scannes le badge.", "Only with your matches and people whose badge you scan.")}</p>
        <ul className="mt-3 divide-y divide-[var(--line)]">
          {(
            [
              ["email", "Email", profile.email],
              ["phone", t("Téléphone", "Phone"), profile.phone || "—"],
              ["linkedin", "LinkedIn", profile.linkedin || "—"],
            ] as [keyof ShareSettings, string, string][]
          ).map(([k, label, value]) => (
            <li key={k} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block truncate text-xs text-ink-3">{value}</span>
              </span>
              <button
                role="switch"
                aria-checked={share[k]}
                aria-label={label}
                onClick={() => setShare(k)}
                className={cx("relative h-7 w-12 shrink-0 rounded-full transition-colors", share[k] ? "bg-[#4fe3a8]" : "bg-[rgba(255,255,255,0.14)]")}
              >
                <span className={cx("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", share[k] ? "left-6" : "left-1")} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="glass flex items-center justify-between rounded-3xl p-5">
        <h2 className="font-bold">{t("Langue", "Language")}</h2>
        <LangSwitch dark />
      </section>

      <section className="rounded-3xl border border-[rgba(255,156,138,0.3)] p-5">
        <h2 className="font-bold text-bad">{t("Supprimer mon compte", "Delete my account")}</h2>
        <p className="mt-1 text-sm text-ink-2">{t("Efface tes inscriptions, tes matchs, tes contacts et tes notes sur tous les événements. Irréversible.", "Erases your registrations, matches, contacts and notes on every event. Cannot be undone.")}</p>
        {confirm ? (
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {t("Annuler", "Cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteAccount();
                router.push("/moi");
              }}
            >
              {t("Oui, tout supprimer", "Yes, delete everything")}
            </Button>
          </div>
        ) : (
          <Button variant="danger" className="mt-3" onClick={() => setConfirm(true)}>
            <Icon name="trash" className="h-4 w-4" /> {t("Supprimer mon compte", "Delete my account")}
          </Button>
        )}
      </section>
    </div>
  );
}
