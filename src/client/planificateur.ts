import { page } from './adresse';
import { compter, implanter, LIMITES, type Plan } from '../plan/implanter';
import type { Scene } from '../moteur/scene';
import { depuisAdresse, palette, versAdresse, type Etat } from './etat';
import { avis, ecrire, ecrirePlan, lire } from './liste';
import { montrerPlan, PITCH, YAW } from './vues';

const racine = document.querySelector<HTMLElement>('[data-plan]')!;
const $ = <T extends HTMLElement>(s: string) => racine.querySelector<T>(s);
const $$ = <T extends HTMLElement>(s: string) => [...racine.querySelectorAll<T>(s)];
const base = racine.dataset.base!, complet = racine.dataset.plan === 'complet';
const noms: Record<string, string[]> = JSON.parse(document.getElementById('noms')!.textContent!);
const toile = $<HTMLCanvasElement>('canvas')!, scene3d = $('.scene')!, bulle = $('.bulle');
let etat: Etat = depuisAdresse(location.hash), plan: Plan = implanter(etat), scene: Scene | null = null, actif: string | null = null, dessus = false;
const m2 = (v: number) => `${Math.round(v)} m²`;

function ecrireTexte() {
  $$<HTMLInputElement>('[name=personnes]').forEach((i) => { if (document.activeElement !== i) i.value = String(etat.personnes); });
  $$<HTMLButtonElement>('[data-pas]').forEach((b) => { const s = Number(b.dataset.pas); b.disabled = s < 0 ? etat.personnes <= LIMITES.min : etat.personnes >= LIMITES.max; });
  $$<HTMLInputElement>('[data-zone]').forEach((i) => { i.checked = etat[i.dataset.zone as 'reunion']; });
  $$<HTMLInputElement>('[name=directions]').forEach((i) => { i.checked = Number(i.value) === etat.directions; i.disabled = Number(i.value) > etat.personnes; });
  $$<HTMLInputElement>('[name=bois]').forEach((i) => { i.checked = Number(i.value) === etat.bois; });
  $$<HTMLInputElement>('[name=tissu]').forEach((i) => { i.checked = Number(i.value) === etat.tissu; });
  const s = $<HTMLInputElement>('[name=surface]');
  if (s) { s.min = String(plan.mini); s.max = String(Math.round(plan.mini * 1.9)); s.value = String(Math.round(plan.surface)); $('[data-mini]')!.textContent = `Au plus juste : ${m2(plan.mini)}`; }
  $$('[data-surface]').forEach((e) => { e.textContent = m2(plan.surface); });
  $$('[data-postes]').forEach((e) => { e.textContent = String(plan.postes); });
  $$('[data-dims]').forEach((e) => { e.textContent = `${plan.l.toFixed(1).replace('.', ',')} × ${plan.p.toFixed(1).replace('.', ',')} m`; });
  const q = compter(plan), n = [...q.values()].reduce((a, b) => a + b, 0);
  $$('[data-pieces]').forEach((e) => { e.textContent = String(n); });
  const l = document.querySelector<HTMLElement>('[data-inventaire]');
  if (l) {
    const vus = new Map([...l.children].map((c) => [(c as HTMLElement).dataset.id, c as HTMLElement]));
    l.replaceChildren(...[...q].map(([id, k]) => {
      let c = vus.get(id);
      if (!c) {
        c = document.createElement('li'); c.dataset.id = id; const [nom, type] = noms[id];
        c.innerHTML = `<a href="${page(racine, `produits/${id}/`)}"><img class="${noms[id][3]}" src="${base}photos/${id}-0-s.webp" alt="" width="400" height="300" loading="lazy" decoding="async"><b></b><span class="n"></span><span class="t"></span></a>`;
        c.querySelector('.n')!.textContent = nom; c.querySelector('.t')!.textContent = type;
      }
      c.querySelector('b')!.textContent = String(k);
      return c;
    }));
  }
  const h = versAdresse(etat);
  $$<HTMLAnchorElement>('[data-vers-plan]').forEach((a) => { a.href = page(racine, `planifier/#${h}`); });
  if (complet) history.replaceState(null, '', `#${h}`);
}
function changer(p: Partial<Etat>) {
  // Un plan demandé au plus juste le reste quand le nombre de personnes change.
  if (!('surface' in p) && ('personnes' in p || 'directions' in p || 'reunion' in p || 'accueil' in p || 'detente' in p)) p.surface = undefined;
  etat = { ...etat, ...p }; etat.directions = Math.min(etat.directions, etat.personnes); etat.personnes = Math.min(LIMITES.max, Math.max(LIMITES.min, etat.personnes || LIMITES.min));
  plan = implanter(etat); choisir(null); ecrireTexte();
  if (scene) { scene.palette(palette(etat)); montrerPlan(scene, plan); } else void demarrer();
}

function choisir(cle: string | null) {
  actif = cle; if (scene) { scene.vif = cle; scene.demander(); }
  if (!bulle) return;
  const m = plan.meubles.find((x) => x.cle === cle);
  bulle.hidden = !m || !!m.decor; if (!m || m.decor) return;
  const [nom, type] = noms[m.modele], a = bulle.querySelector('a')!; a.href = page(racine, `produits/${m.modele}/`); a.textContent = `${type} ${nom}`;
}
function suivre() {
  if (!bulle || !actif || !scene) return;
  const m = plan.meubles.find((x) => x.cle === actif); if (!m) return;
  const [x, y] = scene.ecran(m.x, 1.3, m.z), d = bulle.offsetWidth / 2 + 6;
  bulle.style.transform = `translate(${Math.min(toile.clientWidth - d, Math.max(d, x))}px, ${Math.max(44, y)}px) translate(-50%, -100%)`;
}

let charge: Promise<void> | null = null;
/** Le moteur 3D arrive après l'affichage de la page : l'image fixe tient sa place jusque-là. */
function demarrer(): Promise<void> {
  return charge ??= (async () => {
    try {
      const { Scene } = await import('../moteur/scene');
      const s = new Scene(toile, { yaw: YAW, pitch: PITCH, marge: 1.02 });
      const initial = versAdresse(etat) === versAdresse(depuisAdresse('')), calme = s.calme;
      if (initial) s.calme = true; // même image que l'affiche : pas de seconde entrée en scène
      s.palette(palette(etat)); montrerPlan(s, plan); s.image(); s.calme = calme; if (initial) s.demander();
      s.onVue = suivre; s.manipuler((o) => choisir(o && o.cle !== actif ? o.cle : null));
      scene = s; scene3d.classList.add('prete');
    } catch { scene3d.classList.add('sans3d'); }
  })();
}

$$<HTMLButtonElement>('[data-pas]').forEach((b) => b.addEventListener('click', () => changer({ personnes: etat.personnes + Number(b.dataset.pas) })));
$$<HTMLInputElement>('[name=personnes]').forEach((i) => {
  i.addEventListener('input', () => { const n = Math.round(Number(i.value)); if (n >= LIMITES.min && n <= LIMITES.max) changer({ personnes: n }); });
  i.addEventListener('blur', () => { changer({ personnes: Math.round(Number(i.value)) || etat.personnes }); i.value = String(etat.personnes); });
});
$$<HTMLInputElement>('[data-zone]').forEach((i) => i.addEventListener('change', () => changer({ [i.dataset.zone!]: i.checked })));
for (const k of ['directions', 'bois', 'tissu'] as const) $$<HTMLInputElement>(`[name=${k}]`).forEach((i) => i.addEventListener('change', () => changer({ [k]: Number(i.value) })));
$<HTMLInputElement>('[name=surface]')?.addEventListener('input', (e) => changer({ surface: Number((e.target as HTMLInputElement).value) }));
$$<HTMLButtonElement>('[data-vue]').forEach((b) => b.addEventListener('click', async () => {
  dessus = b.dataset.vue === 'plan'; $$('[data-vue]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  await demarrer(); if (!scene) return;
  scene.yaw = dessus ? 0 : YAW; scene.pitch = dessus ? Math.PI / 2 : PITCH; scene.demander();
}));
$$('[data-devis]').forEach((b) => b.addEventListener('click', () => { ecrire(Object.fromEntries(compter(plan))); ecrirePlan(versAdresse(etat)); location.href = page(racine, `liste/`); }));
$('[data-ajouter-plan]')?.addEventListener('click', () => { const l = lire(); for (const [id, n] of compter(plan)) l[id] = Math.min(999, (l[id] ?? 0) + n); ecrire(l); ecrirePlan(versAdresse(etat)); avis('Le plan est ajouté à votre liste.', [page(racine, `liste/`), 'Voir ma liste']); });
$('[data-partager]')?.addEventListener('click', async () => {
  const url = location.href;
  try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: `Plan pour ${etat.personnes} personnes`, url }); else { await navigator.clipboard.writeText(url); avis('Lien du plan copié.'); } } catch (e) { if ((e as Error).name !== 'AbortError') avis('Copiez l’adresse de la page pour partager ce plan.'); }
});
$('[data-image]')?.addEventListener('click', async () => {
  await demarrer(); if (!scene) return; scene.image();
  const c = document.createElement('canvas'), g = c.getContext('2d')!, W = toile.width, H = toile.height; c.width = W; c.height = H + 90;
  g.fillStyle = '#d5e8f4'; g.fillRect(0, 0, c.width, c.height); g.drawImage(toile, 0, 0); g.fillStyle = '#14161c'; g.font = `600 ${Math.round(W / 46)}px Familjen, sans-serif`;
  g.fillText(`Office Prime  ${plan.postes} postes, ${m2(plan.surface)}, ${plan.l.toFixed(1)} × ${plan.p.toFixed(1)} m`, 30, H + 52);
  c.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `plan-office-prime-${etat.personnes}-personnes.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
});
addEventListener('hashchange', () => { if (complet) changer(depuisAdresse(location.hash)); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') choisir(null); });

ecrireTexte();
const lancer = () => ('requestIdleCallback' in window ? requestIdleCallback(() => void demarrer(), { timeout: 1500 }) : setTimeout(() => void demarrer(), 300));
if (document.readyState === 'complete') lancer(); else addEventListener('load', lancer);
