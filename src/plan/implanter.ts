/** Aménage un plateau de bureaux avec le mobilier du catalogue. Calcul pur, en mètres, testé dans tests/plan.test.ts. */
export interface Besoin { personnes: number; surface?: number; directions: number; reunion: boolean; accueil: boolean; detente: boolean; }
export interface Meuble { cle: string; modele: string; x: number; z: number; ry: number; decor?: boolean; }
export interface Zone { nom: string; x: number; z: number; l: number; p: number; }
export interface Plan { l: number; p: number; surface: number; mini: number; postes: number; meubles: Meuble[]; zones: Zone[]; cloisons: { x: number; z: number; l: number; ry: number }[]; tapis: { x: number; z: number; l: number; p: number }[]; }

export const LIMITES = { min: 2, max: 60 };
const R = 3.7, COULOIR = 1.3, RANG = 3.05, BORD = 0.85, AVANT = 3.1;

/** Emprise au sol (l x p) des meubles que le plan peut poser. */
export const EMPRISE: Record<string, [number, number]> = {
  'bureau-horizon': [2.2, 0.9], 'bench-primavera-6': [3.64, 1.22], 'bench-primavera-4': [2.42, 1.22], 'bureau-uno': [1.5, 0.75],
  'tekna-gm': [0.6, 0.6], infotek: [0.6, 0.6], 'bologne-luge': [0.52, 0.55], sygma: [0.5, 0.55],
  'reunion-quadra': [1.2, 1.2], 'reunion-horizon': [2.4, 1.2], 'reunion-flash': [3.6, 1.2], 'reunion-sky': [4, 1.4],
  'salon-costa': [1.6, 0.8], 'salon-barcelone': [0.75, 0.8], 'basse-horizon': [0.6, 0.6],
  'accueil-square': [1.8, 0.75], 'momento-bas': [0.9, 0.45], plante: [0.4, 0.4],
};

const REUNIONS = [{ max: 8, m: 'reunion-quadra', l: 3.4, t: [1.2, 1.2], n: 0, bout: 1 }, { max: 18, m: 'reunion-horizon', l: 4.6, t: [2.4, 1.2], n: 3, bout: 1 }, { max: 34, m: 'reunion-flash', l: 5.8, t: [3.6, 1.2], n: 4, bout: 1 }, { max: 999, m: 'reunion-sky', l: 6.2, t: [4, 1.4], n: 5, bout: 1 }];

function essayer(b: Besoin, l: number, p: number): Plan | null {
  const m: Meuble[] = [], zones: Zone[] = [], cloisons: Plan['cloisons'] = [], tapis: Plan['tapis'] = [];
  const pose = (cle: string, modele: string, x: number, z: number, ry = 0, decor = false) => m.push({ cle, modele, x, z, ry, decor });
  const nd = Math.min(b.directions, b.personnes), reste = b.personnes - nd;
  const salle = b.reunion ? REUNIONS.find((r) => b.personnes <= r.max)! : null;
  const fermes = nd * 3.7 + (salle?.l ?? 0), fond = fermes > 0;
  if (fermes > l + 1e-6) return null;
  const libre = l - fermes;
  const detenteFond = b.detente && fond && libre >= 3.3;
  const avant = b.accueil || (b.detente && !detenteFond) ? AVANT : 0;
  // Sans espace libre à côté, les pièces fermées s'étirent pour remplir le fond.
  const etire = fond && !detenteFond ? Math.min(l / fermes, 1.35) : 1;

  let x = 0;
  const vitre = (x0: number, w: number, dernier: boolean) => {
    const porte = 0.95;
    cloisons.push({ x: x0 + (w - porte) / 2 + porte, z: R, l: w - porte, ry: 0 });
    if (!dernier) cloisons.push({ x: x0 + w, z: R / 2, l: R, ry: 90 });
  };
  for (let i = 0; i < nd; i++) {
    const w = 3.7 * etire, cx = x + w / 2 + 0.2;
    pose(`dir${i}`, 'bureau-horizon', cx, 1.62); pose(`dirs${i}`, 'tekna-gm', cx + 0.1, 0.72);
    pose(`dirv${i}a`, 'bologne-luge', cx - 0.4, 2.6, 180); pose(`dirv${i}b`, 'bologne-luge', cx + 0.45, 2.6, 180);
    zones.push({ nom: 'Direction', x, z: 0, l: w, p: R });
    vitre(x, w, x + w > l - 0.01); x += w;
  }
  if (salle) {
    const w = salle.l * etire, cx = x + w / 2, cz = R / 2, [tl, tp] = salle.t;
    pose('reu', salle.m, cx, cz); tapis.push({ x: cx, z: cz, l: Math.min(tl + 1.7, w - 0.3), p: Math.min(tp + 1.9, R - 0.3) });
    let k = 0;
    if (!salle.n) for (const [dx, dz, a] of [[0, -0.85, 0], [0, 0.85, 180], [-0.85, 0, 90], [0.85, 0, -90]]) pose(`reus${k++}`, 'sygma', cx + dx, cz + dz, a);
    else {
      for (let i = 0; i < salle.n; i++) for (const s of [-1, 1]) pose(`reus${k++}`, 'sygma', cx - tl / 2 + (tl / salle.n) * (i + 0.5), cz + s * (tp / 2 + 0.24), s < 0 ? 0 : 180);
      for (const s of [-1, 1]) pose(`reus${k++}`, 'sygma', cx + s * (tl / 2 + 0.26), cz, s < 0 ? 90 : -90);
    }
    zones.push({ nom: 'Réunion', x, z: 0, l: w, p: R });
    vitre(x, w, x + w > l - 0.01); x += w;
  }
  const salon = (x0: number, z0: number, w: number, pr: number) => {
    const cx = x0 + w / 2, cz = z0 + pr / 2;
    tapis.push({ x: cx, z: cz, l: 2.9, p: 2.5 });
    pose('det0', 'salon-costa', cx, cz - 0.95); pose('det1', 'salon-barcelone', cx - 1.0, cz + 0.55, 140); pose('det2', 'salon-barcelone', cx + 1.0, cz + 0.55, 220); pose('dett', 'basse-horizon', cx, cz + 0.05);
    pose('detp', 'plante', cx + 1.25, cz - 1.0, 0, true);
    zones.push({ nom: 'Détente', x: x0, z: z0, l: w, p: pr });
  };
  if (detenteFond) salon(x, 0.05, libre, R - 0.6);

  // Plateau ouvert : des rangs de benches, puis un bureau individuel pour le dernier poste.
  const z0 = fond ? R + COULOIR : 0.35, z1 = p - (avant || 0.35), dispo = z1 - z0;
  if (dispo < 0) return null;
  let r = reste, postes = nd;
  if (r > 0) {
    const rangsMax = Math.floor(dispo / RANG + 1e-6), utile = l - 2 * BORD, rangs: { m: string; w: number; n: number }[][] = [];
    while (r > 0) {
      if (rangs.length >= rangsMax) return null;
      const rang: { m: string; w: number; n: number }[] = []; let w = 0;
      while (r > 0) {
        const e = rang.length ? 0.95 : 0, tient = (v: number) => w + e + v <= utile + 1e-6;
        const c = r === 1 && tient(1.5) ? { m: 'bureau-uno', w: 1.5, n: 1 } : r > 4 && tient(3.64) ? { m: 'bench-primavera-6', w: 3.64, n: 6 } : tient(2.42) ? { m: 'bench-primavera-4', w: 2.42, n: 4 } : null;
        if (!c) break;
        rang.push(c); w += e + c.w; r -= c.n;
      }
      if (!rang.length) return null;
      rangs.push(rang);
    }
    const pas = dispo / rangs.length; let k = 0;
    rangs.forEach((rang, i) => {
      const tot = rang.reduce((s, c) => s + c.w, 0), jeu = Math.min(1.8, rang.length > 1 ? (utile - tot) / (rang.length - 1) : 0);
      let cx = l / 2 - (tot + jeu * (rang.length - 1)) / 2; const cz = z0 + pas * (i + 0.5);
      for (const c of rang) {
        const mx = cx + c.w / 2; pose(`b${k}`, c.m, mx, cz);
        if (c.n === 1) pose(`b${k}s0`, 'infotek', mx, cz - 0.62);
        else for (let j = 0; j < c.n; j++) { const s = j % 2 ? 1 : -1; pose(`b${k}s${j}`, 'infotek', mx - c.w / 2 + (c.w / (c.n / 2)) * (Math.floor(j / 2) + 0.5), cz + s * 0.95, s < 0 ? 0 : 180); }
        postes += c.n; cx += c.w + jeu; k++;
      }
    });
    const nr = Math.min(Math.ceil(reste / 6), Math.floor((dispo - 0.4) / 0.92) * 2), cote = Math.ceil(nr / 2);
    for (let i = 0; i < nr; i++) { const g = i % 2 === 0, j = Math.floor(i / 2), n = g ? cote : nr - cote; pose(`rg${i}`, 'momento-bas', g ? 0.26 : l - 0.26, z0 + dispo / 2 + (j - (n - 1) / 2) * 0.92, g ? 90 : -90); }
    zones.push({ nom: 'Plateau', x: 0, z: z0, l, p: dispo });
  }
  if (avant) {
    const zA = p - AVANT;
    if (b.accueil) {
      const w = b.detente && !detenteFond ? l - 3.5 : l; if (w < 3) return null;
      const cx = l - Math.min(w, 4.4) / 2;
      pose('acc', 'accueil-square', cx, zA + 1.5); pose('accs', 'infotek', cx, zA + 0.75); pose('accp', 'plante', cx + Math.min(1.35, w / 2 - 0.25), zA + 1.6, 0, true);
      zones.push({ nom: 'Accueil', x: l - Math.min(w, 4.4), z: zA, l: Math.min(w, 4.4), p: AVANT });
    }
    if (b.detente && !detenteFond) { if (l < 3.4) return null; salon(0, zA, 3.5, AVANT); }
  }
  return { l, p, surface: l * p, mini: 0, postes, meubles: m, zones, cloisons, tapis };
}

function pourSurface(b: Besoin, s: number): Plan | null {
  let mieux: Plan | null = null, note = Infinity;
  for (let q = 0.7; q <= 2.2; q += 0.05) {
    const l = Math.round(Math.sqrt(s * q) * 20) / 20, r = essayer(b, l, s / l);
    if (r && Math.abs(q - 1.35) < note) { mieux = r; note = Math.abs(q - 1.35); }
  }
  return mieux;
}

/** Plus petite surface où tout tient, puis le plan à la surface demandée si elle suffit. */
export function implanter(b: Besoin): Plan {
  let mini = 8;
  while (!pourSurface(b, mini)) { mini += mini < 60 ? 1 : 2; if (mini > 2000) throw new Error('Aucun plan possible'); }
  let plan: Plan | null = null;
  for (let s = Math.max(mini, b.surface ?? 0); !plan; s += 1) plan = pourSurface(b, s);
  return { ...plan, mini };
}

/** Quantités de mobilier du plan, sans la décoration. */
export function compter(p: Plan): Map<string, number> {
  const q = new Map<string, number>();
  for (const m of p.meubles) if (!m.decor) q.set(m.modele, (q.get(m.modele) ?? 0) + 1);
  return q;
}
