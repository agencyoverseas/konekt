"use client";

import { useMemo } from "react";
import { accountProfile, accountRecords, activityOf, contactsOf, focusEvent } from "./account";
import { useStore } from "./store";

/** Date du jour (AAAA-MM-JJ), base des comptes à rebours et du tri passé / à venir. */
export const today = () => new Date().toISOString().slice(0, 10);

/** Le compte Konekt de l'appareil : inscriptions, fiche, événement mis en avant, contacts, activité. */
export function useAccount() {
  const store = useStore();
  const { me, participants, events, exchanges, announcements, lang } = store;
  return useMemo(() => {
    const slice = { me, participants, events, exchanges, announcements };
    const records = accountRecords(slice);
    const profile = accountProfile(slice);
    const day = today();
    const focus = focusEvent(slice, day);
    const contacts = contactsOf(slice);
    const activity = activityOf(slice, contacts, lang);
    return { records, profile, focus, contacts, activity, day, hasAccount: records.length > 0 };
  }, [me, participants, events, exchanges, announcements, lang]);
}
