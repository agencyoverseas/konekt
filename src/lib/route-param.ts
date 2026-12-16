"use client";

import { useParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { BASE } from "./base";

/*
  Paramètre d'URL dynamique ([slug], [id]) compatible avec l'export statique.
  En statique, seules les pages des données de démo sont générées, plus une page joker « _ ».
  Pour un élément créé pendant la démo (nouvel événement, thème copié, ton propre profil),
  public/404.html renvoie vers la page joker avec le vrai chemin dans ?p=, et on relit la valeur ici.
*/
const noop = () => () => {};

function fromFallback(name: string, routeSegment: string): string {
  const p = new URLSearchParams(window.location.search).get("p");
  if (!p) return "_";
  const parts = p.replace(BASE, "").split("/").filter(Boolean);
  const i = parts.indexOf(routeSegment);
  return i >= 0 && parts[i + 1] ? decodeURIComponent(parts[i + 1]) : "_";
  void name;
}

export function useRouteParam(name: string, routeSegment: string): string {
  const params = useParams<Record<string, string>>();
  const raw = params?.[name] ?? "_";
  const resolved = useSyncExternalStore(
    noop,
    () => (raw === "_" ? fromFallback(name, routeSegment) : raw),
    () => raw
  );
  return resolved;
}
