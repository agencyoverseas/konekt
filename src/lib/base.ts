/*
  Préfixe d'URL du site. Vide en local et sur un hébergeur classique.
  Pour GitHub Pages, le site vit sous /konekt : NEXT_PUBLIC_BASE_PATH=/konekt (voir scripts/build-pages.mjs).
  Les <Link> et router.push de Next ajoutent ce préfixe tout seuls ; il faut l'ajouter à la main
  pour les images, le service worker, le manifeste et les URL absolues (QR codes, liens d'email).
*/
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Vrai dans l'export statique (pas de serveur, donc pas de route /api). */
export const STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
export const asset = (path: string) => `${BASE}${path}`;
