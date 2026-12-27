/** Copie du site qui s'ouvre d'un double-clic, sans serveur ni connexion. À lancer après « npm run build » (BASE_PATH vide). */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const src = path.resolve('dist'), out = 'dist-hors-ligne';
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(src, out, { recursive: true }); fs.rmSync(`${out}/_astro`, { recursive: true, force: true }); fs.mkdirSync(`${out}/js`);
const police = fs.readFileSync(`${src}/fonts/familjen.woff2`).toString('base64'), faits = new Map();
// Les modules sont interdits en file:// : les scripts d'une page sont réunis dans un fichier classique, moteur 3D compris.
async function reunir(scripts) {
  const texte = scripts.map(([, attrs, corps]) => { const s = attrs.match(/src="([^"]+)"/)?.[1]; return s ? `import ${JSON.stringify(s)};` : corps; }).join('\n');
  if (!faits.has(texte)) {
    const nom = `js/s${faits.size}.js`; faits.set(texte, nom);
    await build({ stdin: { contents: texte, resolveDir: src }, bundle: true, minify: true, format: 'iife', outfile: `${out}/${nom}`, logLevel: 'error', plugins: [{ name: 'racine', setup: (b) => b.onResolve({ filter: /^\// }, (a) => (a.path.startsWith(src) ? undefined : { path: src + a.path })) }] });
  }
  return `<script defer src="/${faits.get(texte)}"></script>`;
}
for (const f of fs.readdirSync(out, { recursive: true }).filter((x) => x.endsWith('.html'))) {
  let h = fs.readFileSync(`${out}/${f}`, 'utf8');
  const scripts = [...h.matchAll(/<script type="module"([^>]*)>([\s\S]*?)<\/script>/g)];
  for (const m of scripts) h = h.replace(m[0], () => '');
  const suite = scripts.length ? await reunir(scripts) : '';
  h = h.replace('</head>', () => `${suite}</head>`);
  const haut = '../'.repeat(f.split(path.sep).length - 1) || './';
  const rel = (u) => { if (!u.startsWith('/') || u.startsWith('//')) return u; const [, p, q] = u.slice(1).match(/^([^?#]*)(.*)$/); return haut + p + (p === '' || p.endsWith('/') ? 'index.html' : '') + q; };
  h = h.replace(/<link rel="preload"[^>]*as="font"[^>]*>/g, '').replace(/url\(\/fonts\/familjen\.woff2\)/, `url(data:font/woff2;base64,${police})`)
    .replace(/\b(href|src)="([^"]*)"/g, (_, a, u) => `${a}="${rel(u)}"`).replace(/\b((?:image)?srcset)="([^"]*)"/g, (_, a, s) => `${a}="${s.split(', ').map((x) => rel(x)).join(', ')}"`)
    .replace(/data-base="\/"/g, `data-base="${haut}" data-page="index.html"`);
  fs.writeFileSync(`${out}/${f}`, h);
}
for (const x of ['robots.txt', '_headers', 'fonts']) fs.rmSync(`${out}/${x}`, { recursive: true, force: true });
console.log('Version hors ligne prête :', out);
