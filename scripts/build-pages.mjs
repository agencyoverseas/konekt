// Construit le site statique complet (landing + app participant + admin + démo) pour GitHub Pages.
// Usage : npm run build:pages  ->  dossier out/
// - L'export statique n'a pas de serveur : la route /api/emails est mise de côté le temps du build
//   (l'écran Emails reste en mode démo).
// - out/404.html renvoie les éléments créés pendant la démo vers les pages joker « _ » (src/lib/route-param.ts).
import { execSync } from "node:child_process";
import { existsSync, renameSync, writeFileSync } from "node:fs";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/konekt";
const api = "src/app/api";
const parked = ".api-parked";

if (existsSync(api)) renameSync(api, parked);
try {
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_BASE_PATH: base, NEXT_PUBLIC_STATIC_EXPORT: "1" },
  });
} finally {
  if (existsSync(parked)) renameSync(parked, api);
}

writeFileSync("out/.nojekyll", "");
writeFileSync(
  "out/404.html",
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Konekt</title>
<script>
(function () {
  var base = ${JSON.stringify(base)};
  var path = location.pathname;
  var m = path.slice(base.length).match(/^\\/(e|admin\\/evenements|admin\\/participants|admin\\/questionnaires)\\/([^/]+)(\\/.*)?$/);
  if (m && m[2] !== "_") {
    var rest = m[3] || "/";
    if (rest.slice(-1) !== "/") rest += "/";
    var q = new URLSearchParams(location.search);
    q.set("p", path);
    location.replace(base + "/" + m[1] + "/_" + rest + "?" + q.toString() + location.hash);
  }
})();
</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#06100b;color:#e8f2e9;font:16px system-ui,sans-serif;text-align:center}a{color:#b4ef3a}</style>
</head><body><main><p>Page introuvable.</p><p><a href="${base}/">Retour à l'accueil Konekt</a></p></main></body></html>
`
);
console.log("Site statique prêt dans out/ (préfixe " + base + ")");
