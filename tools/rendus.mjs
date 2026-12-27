/** Dessine les images fixes du site avec le moteur 3D : produits, lieux, plan d'ouverture. Demande Playwright. */
import { build } from 'esbuild';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync('public/rendus', { recursive: true });
const js = (await build({ entryPoints: ['tools/entree-rendus.ts'], bundle: true, write: false, format: 'iife', define: { 'import.meta.env': '{}' } })).outputFiles[0].text;
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await nav.newPage({ deviceScaleFactor: 2 });
page.on('pageerror', (e) => { throw e; });
await page.setContent('<canvas id="c" style="position:fixed;inset:0"></canvas>');
await page.addScriptTag({ content: js });
/** Rend une vue et la ramène en PNG. h absent : cadrage au plus juste. */
const prise = (f, a) => page.evaluate(`(${f})(${JSON.stringify(a)})`).then((u) => Buffer.from(u.split(',')[1], 'base64'));
const ecrire = async (b, nom, tailles, q = 82) => { for (const [s, w] of tailles) await sharp(b).resize(w).webp({ quality: q, alphaQuality: 90, effort: 6 }).toFile(`public/rendus/${nom}${s}.webp`); };

const ids = await page.evaluate('PRODUITS.map(p=>p.id)');
for (const id of ids) await ecrire(await prise((id) => {
  c.style.width = '720px'; c.style.height = '600px';
  window.sp ??= new Scene(c, { statique: true, yaw: 0.6, pitch: 0.42, marge: 1.1 });
  vueProduit(sp, id); sp.image(); return c.toDataURL();
}, id), id, [['', 720], ['-s', 300]]);

await page.evaluate(`(()=>{const n=document.createElement('canvas');n.id='d';n.style.cssText='position:fixed;inset:0';document.body.append(n)})()`);
const cadre = (o) => {
  const e = o.esp ? ESPACES.find((x) => x.id === o.esp) : null, p = e ? null : implanter(DEFAUT);
  window.sd ??= new Scene(d, { statique: true, yaw: 0.6, pitch: 0.68, marge: 1.02 });
  sd.salle(e ? e.salle : { l: p.l, p: p.p, murs: true, cloisons: p.cloisons, tapis: p.tapis }); sd.objets(e ? e.objets : p.meubles);
  d.style.width = o.w + 'px'; d.style.height = o.h + 'px'; sd.image(); return d.toDataURL();
};
for (const id of await page.evaluate('ESPACES.map(e=>e.id)')) await ecrire(await prise(cadre, { esp: id, w: 800, h: 620 }), `espace-${id}`, [['', 1000], ['-s', 560]]);
await ecrire(await prise(cadre, { w: 1000, h: 760 }), 'plan', [['', 1600], ['-m', 900]], 80);
await nav.close();
const n = fs.readdirSync('public/rendus'); console.log(n.length, 'images,', Math.round(n.reduce((s, f) => s + fs.statSync(`public/rendus/${f}`).size, 0) / 1024), 'Ko');
