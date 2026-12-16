// Rendu des visuels 3D de l'appli (public/app/*.webp) avec three.js dans Chromium headless.
// Usage : dans ce dossier, npm i three@0.170 playwright ; copier public/brand/konekt-kx.png ici ; node shoot.js
// puis convertir card.png et crystals.png en WebP 900x750 vers public/app/.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const mode of ['card', 'crystals']) {
    const p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
    p.on('console', m => console.log(mode, m.type(), m.text()));
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.route('http://render.local/**', r => { const u = new URL(r.request().url()); const f = path.join(__dirname, decodeURIComponent(u.pathname)); r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.png') ? 'image/png' : 'text/html' }); });
    await p.goto('http://render.local/scene.html?mode=' + mode);
    await p.waitForFunction(() => window.__done, null, { timeout: 120000 });
    const d = await p.evaluate(() => window.__png); fs.writeFileSync(`/home/user/render/${mode}.png`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
