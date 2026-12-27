/** Liste de devis : gardée sur l'appareil du visiteur, jamais envoyée sans son geste. */
export type Liste = Record<string, number>;
const CLE = 'op-liste', PLAN = 'op-plan';
const suiveurs: (() => void)[] = [];
export function lire(): Liste {
  try {
    const l = JSON.parse(localStorage.getItem(CLE) || '{}');
    return Object.fromEntries(Object.entries(l).filter(([, n]) => Number.isInteger(n) && (n as number) > 0 && (n as number) < 1000)) as Liste;
  } catch { return {}; }
}
export function ecrire(l: Liste) { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch { /* stockage bloqué : la page reste utilisable */ } suiveurs.forEach((f) => f()); }
export const ajouter = (id: string, n = 1) => { const l = lire(); l[id] = Math.min(999, (l[id] ?? 0) + n); ecrire(l); };
export const compte = () => Object.values(lire()).reduce((a, b) => a + b, 0);
export const surChangement = (f: () => void) => { suiveurs.push(f); addEventListener('storage', (e) => { if (e.key === CLE) f(); }); };
export const lirePlan = () => { try { return localStorage.getItem(PLAN) || ''; } catch { return ''; } };
export const ecrirePlan = (h: string) => { try { h ? localStorage.setItem(PLAN, h) : localStorage.removeItem(PLAN); } catch { /* idem */ } };
let minuterie = 0;
export function avis(texte: string, lien?: [string, string]) {
  const a = document.querySelector<HTMLElement>('.avis')!; a.textContent = texte;
  if (lien) { const l = document.createElement('a'); l.href = lien[0]; l.textContent = lien[1]; a.append(' ', l); }
  a.hidden = false; clearTimeout(minuterie); minuterie = window.setTimeout(() => { a.hidden = true; }, 5000);
}
