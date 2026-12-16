"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { Button, Card, inputCls, cx } from "@/components/ui";
import { useStore, useT } from "@/lib/store";
import type { KEvent } from "@/lib/types";

/*
  Annonce aux participants : l'admin écrit un message, il apparaît dans l'appli participant
  (bandeau + activité récente de l'accueil). Les annonces de début de tour sont, elles, automatiques.
*/
export function AnnounceCard({ event }: { event: KEvent }) {
  const { announcements, announce } = useStore();
  const t = useT();
  const [text, setText] = useState("");
  const mine = announcements.filter((a) => a.eventId === event.id).slice(-3).reverse();
  return (
    <Card title={t("Annonce aux participants", "Announcement to attendees")} action={<span className="text-xs text-ink-3">{t("Affichée dans l'appli, en direct", "Shown live in the app")}</span>}>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          announce(event.id, text);
          setText("");
        }}
      >
        <input
          className={cx(inputCls, "flex-1")}
          maxLength={160}
          placeholder={t("Ex. Pause café de 10 min, reprise à 15 h 30 en zone BTP.", "E.g. 10-min coffee break, back at 3:30 pm in the construction zone.")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label={t("Texte de l'annonce", "Announcement text")}
        />
        <Button variant="forest" type="submit" disabled={!text.trim()}>
          <Icon name="mail" className="h-4 w-4" /> {t("Envoyer", "Send")}
        </Button>
      </form>
      {mine.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-ink-2">
          {mine.map((a) => (
            <li key={a.id}>
              <span className="num font-semibold text-ink">{a.at}</span> · {a.text}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
