import { page } from './adresse';
import type { Scene } from '../moteur/scene';
import { palette } from './etat';
import { ajouter, avis } from './liste';
import { vueProduit } from './vues';

const r = document.querySelector<HTMLElement>('[data-produit]')!, id = r.dataset.produit!, nom = r.dataset.nom!;
const boite = r.querySelector<HTMLElement>('.scene'), toile = r.querySelector('canvas');
const q = r.querySelector<HTMLInputElement>('[name=quantite]')!;
const borne = () => { q.value = String(Math.min(999, Math.max(1, Math.round(Number(q.value)) || 1))); };
r.querySelectorAll<HTMLButtonElement>('[data-pas]').forEach((b) => b.addEventListener('click', () => { q.value = String(Number(q.value) + Number(b.dataset.pas)); borne(); }));
q.addEventListener('blur', borne);
r.querySelector('[data-ajouter]')!.addEventListener('click', () => { borne(); ajouter(id, Number(q.value)); avis(`${nom} : ${q.value} dans votre liste.`, [page(r, `liste/`), 'Voir ma liste']); });

if (boite && toile) {
  const etat = { bois: 0, tissu: 0 }; let scene: Scene | null = null;
  const cotes: number[] = JSON.parse(boite.dataset.cotes || '[]');
  const svg = boite.querySelector<SVGSVGElement>('.cotes');
  let b: ReturnType<typeof vueProduit>;
  const tracer = () => {
    if (!svg || !scene || !cotes.length) return;
    // Les cotes se posent sur les arêtes tournées vers le visiteur.
    const [x0] = b.min, [, , z1] = b.max, x1 = x0 + cotes[0] / 1000, h = cotes[2] / 1000, z0 = z1 - cotes[1] / 1000, c = Math.cos(scene.yaw), s = Math.sin(scene.yaw), e = 0.1;
    const zf = c > 0 ? z1 + e : z0 - e, xf = s > 0 ? x1 + e : x0 - e, xh = c * (s > 0 ? 1 : -1) > 0 ? x0 - e : x1 + e, zh = c > 0 ? z1 + e : z0 - e;
    const t: [number[], number[], number][] = [[[x0, 0, zf], [x1, 0, zf], cotes[0]], [[xf, 0, z0], [xf, 0, z1], cotes[1]], [[xh, 0, zh], [xh, h, zh], cotes[2]]];
    svg.innerHTML = t.map(([a, d, v]) => {
      const [ax, ay] = scene!.ecran(a[0], a[1], a[2]), [dx, dy] = scene!.ecran(d[0], d[1], d[2]);
      return `<path d="M${ax} ${ay}L${dx} ${dy}"/><circle cx="${ax}" cy="${ay}" r="3"/><circle cx="${dx}" cy="${dy}" r="3"/><text x="${(ax + dx) / 2}" y="${(ay + dy) / 2}">${v.toLocaleString('fr-FR')}</text>`;
    }).join('');
  };
  const lancer = async () => {
    try {
      const { Scene } = await import('../moteur/scene');
      const s = new Scene(toile, { yaw: 0.6, pitch: 0.42, marge: 1.1 }), calme = s.calme;
      s.calme = true; b = vueProduit(s, id); scene = s; s.onVue = tracer; s.image(); s.calme = calme; s.demander(); s.manipuler(); boite.classList.add('prete');
      r.querySelectorAll<HTMLInputElement>('[data-teinte]').forEach((i) => i.addEventListener('change', () => { etat[i.name as 'bois'] = Number(i.value); s.palette(palette(etat)); }));
      r.querySelector('button[data-cotes]')?.addEventListener('click', (e) => { const o = boite.classList.toggle('avec-cotes'); (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(o)); });
    } catch { boite.classList.add('sans3d'); r.querySelector('.teintes')?.remove(); }
  };
  let pret = false;
  r.addEventListener('vue3d', () => { if (!pret) { pret = true; void lancer(); } });
}
const panneaux = [...r.querySelectorAll<HTMLElement>('[data-panneau]')], boutons = [...r.querySelectorAll<HTMLButtonElement>('[data-voir]')], teintes = r.querySelector<HTMLElement>('.teintes');
boutons.forEach((b) => b.addEventListener('click', () => {
  const v = b.dataset.voir!; boutons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); panneaux.forEach((p) => { p.hidden = p.dataset.panneau !== v; });
  if (teintes) teintes.hidden = v !== '3d'; if (v === '3d') r.dispatchEvent(new Event('vue3d'));
}));
