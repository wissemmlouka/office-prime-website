/** Mobilier dessiné à l'échelle avec les dimensions du catalogue Office Prime. Formes indicatives. L'avant est vers +z. */
import type { Piece, Teinte } from './geo';

const cyl = (x: number, y: number, z: number, d: number, h: number, t: Teinte, o: Partial<Piece> = {}): Piece => ({ x, y, z, l: d, p: d, h, r: d / 2, t, ...o });
const EP = 0.034;

/** Déplace un groupe de pièces d'un bloc, avec une rotation autour de la verticale. */
export function placer(ps: Piece[], x: number, z: number, ry = 0): Piece[] {
  const a = ry * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return ps.map((p) => ({ ...p, x: x + (p.x ?? 0) * c + (p.z ?? 0) * s, z: z - (p.x ?? 0) * s + (p.z ?? 0) * c, ry: (p.ry ?? 0) + ry }));
}

const ecran = (x: number, y: number, z: number, ry = 0): Piece[] => placer([
  { l: 0.22, p: 0.16, h: 0.012, r: 0.03, y, t: 'noir' },
  { l: 0.04, p: 0.02, h: 0.2, y, z: -0.02, t: 'noir' },
  { l: 0.56, p: 0.022, h: 0.33, r: 0.008, b: 0.004, y: y + 0.13, t: 'noir' },
  { l: 0.53, p: 0.004, h: 0.3, y: y + 0.145, z: 0.0125, t: 'ecran' },
], x, z, ry);
const clavier = (x: number, y: number, z: number, ry = 0): Piece[] => placer([{ l: 0.42, p: 0.13, h: 0.014, r: 0.02, y, t: 'clair' }, { x: 0.3, l: 0.06, p: 0.1, h: 0.02, r: 0.03, y, t: 'clair' }], x, z, ry);

// ---- Bureaux ----
function pietement(l: number, p: number, h: number, t: Teinte = 'noir'): Piece[] {
  const e = 0.05;
  return [-1, 1].flatMap((s) => [
    { x: s * (l / 2 - 0.09), z: -p / 2 + 0.07, l: e, p: e, h, r: 0.008, t },
    { x: s * (l / 2 - 0.09), z: p / 2 - 0.07, l: e, p: e, h, r: 0.008, t },
    { x: s * (l / 2 - 0.09), y: h - e, l: e, p: p - 0.14, h: e, t },
  ] as Piece[]);
}
function plateau(l: number, p: number, t: Teinte = 'bois', y = 0.75, r = 0.02): Piece { return { l, p, h: EP, y: y - EP, r, b: 0.005, t }; }

/** Piètement en cadre fermé, comme les gammes Cube, Uno et Line. */
const cadres = (l: number, p: number, t: Teinte = 'noir'): Piece[] => [...pietement(l, p, 0.75 - EP, t), ...[-1, 1].map((s): Piece => ({ x: s * (l / 2 - 0.09), l: 0.05, p: p - 0.14, h: 0.04, t }))];
/** Plateau arrondi et pieds inclinés de la gamme Malaga. */
const malaga = (t: Teinte, verre = false, c: Teinte = 'sombre'): Piece[] => [
  { l: 2.4, p: 1, h: 0.035, y: 0.715, r: 0.46, b: 0.006, t, verre }, ...[-1, 1].flatMap((sx) => [-1, 1].map((sz): Piece => ({ x: sx * 0.86, z: sz * 0.33, l: 0.05, p: 0.07, h: 0.74, rz: sx * 13, rx: sz * -9, r: 0.02, f: 0.7, t: c === 'clair' ? 'clair' : 'noir' }))), { l: 1.7, p: 0.05, h: 0.05, y: 0.66, t: 'noir' },
  ...placer([{ l: 0.5, p: 1.5, h: 0.56, y: 0.04, r: 0.01, t: c }, { l: 0.52, p: 1.52, h: 0.03, y: 0.6, r: 0.01, t: 'bois' }], -0.94, -0.62), ...ecran(0.2, 0.75, 0.12, 190), ...clavier(0.2, 0.75, -0.18, 180)];

/** Bureau de direction : plateau épais, piètement plein, voile de fond, retour bas. Le siège est vers -z. */
function direction(l: number, p: number, o: { retour?: [number, number, number]; plan?: Teinte; pied?: Teinte; voile?: Teinte; verre?: boolean } = {}): Piece[] {
  const plan = o.plan ?? 'bois', pied = o.pied ?? 'sombre';
  const q: Piece[] = [
    { l, p, h: 0.055, y: 0.695, r: 0.025, b: 0.008, t: plan, verre: o.verre },
    { x: l / 2 - 0.12, l: 0.06, p: p - 0.16, h: 0.695, r: 0.01, t: pied },
    { x: -l / 2 + 0.12, l: 0.06, p: p - 0.16, h: 0.695, r: 0.01, t: pied },
    { z: p / 2 - 0.2, l: l - 0.3, p: 0.025, h: 0.42, y: 0.275, t: o.voile ?? pied },
    { x: 0.05, z: 0.02, l: 0.75, p: 0.42, h: 0.006, y: 0.75, r: 0.02, t: 'noir' },
    ...ecran(-l / 2 + 0.55, 0.75, 0.08, 205),
  ];
  if (o.retour) {
    const [rl, rp, rh] = o.retour, x = -l / 2 + rp / 2 + 0.03, z = p / 2 - 0.03 - rl / 2;
    q.push(
      { x, z, l: rp, p: rl, h: rh - 0.12, y: 0.09, r: 0.012, b: 0.004, t: pied },
      { x, z, l: rp + 0.02, p: rl + 0.02, h: 0.03, y: rh - 0.03, r: 0.015, b: 0.004, t: plan === 'clair' ? 'clair' : 'bois' },
      { x, z, l: rp - 0.1, p: rl - 0.1, h: 0.09, t: 'noir' },
    );
    for (let i = 1; i < 4; i++) q.push({ x: x + rp / 2 + 0.002, z: z - rl / 2 + (rl * i) / 4, l: 0.004, p: 0.008, h: rh - 0.16, y: 0.11, t: 'noir' });
  }
  return q;
}

function poste(l = 1.5, p = 0.75, retour?: [number, number], t: Teinte = 'bois', pied: Teinte = 'noir'): Piece[] {
  const q = [plateau(l, p, t), ...cadres(l, p, pied), ...ecran(0.05, 0.75, 0.17, 180), ...clavier(0.05, 0.75, -0.12, 180)];
  if (retour) q.push(...placer([plateau(retour[1], retour[0], t), { l: retour[1] - 0.04, p: 0.4, h: 0.6, y: 0.04, z: -retour[0] / 2 + 0.22, r: 0.01, t: 'clair' }], -l / 2 + retour[1] / 2, -p / 2 - retour[0] / 2));
  return q;
}

/** Bench : postes face à face, écran de séparation en tissu. */
function bench(l: number, p: number, n: number): Piece[] {
  const w = l / n, q: Piece[] = [];
  for (let i = 0; i < n; i++) {
    const x = -l / 2 + w * (i + 0.5);
    for (const s of [-1, 1]) {
      q.push({ x, z: s * p / 4, l: w - 0.012, p: p / 2 - 0.015, h: EP, y: 0.75 - EP, r: 0.012, b: 0.004, t: 'bois' });
      q.push(...ecran(x, 0.75, s * 0.15, s > 0 ? 0 : 180), ...clavier(x, 0.75, s * 0.42, s > 0 ? 0 : 180));
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = -l / 2 + 0.05 + ((l - 0.1) * i) / n;
    q.push({ x, z: -p / 2 + 0.07, l: 0.05, p: 0.05, h: 0.716, t: 'metal' }, { x, z: p / 2 - 0.07, l: 0.05, p: 0.05, h: 0.716, t: 'metal' }, { x, y: 0.666, l: 0.05, p: p - 0.1, h: 0.05, t: 'metal' });
  }
  q.push({ l: l - 0.06, p: 0.03, h: 0.4, y: 0.76, r: 0.012, b: 0.008, t: 'tissu' });
  return q;
}

// ---- Tables ----
function tableRect(l: number, p: number, t: Teinte = 'bois', style: 'pieds' | 'panneaux' | 'v' = 'pieds'): Piece[] {
  const q: Piece[] = [{ l, p, h: 0.04, y: 0.71, r: 0.03, b: 0.006, t }];
  if (style === 'panneaux') q.push(...[-1, 1].map((s): Piece => ({ x: s * (l / 2 - l * 0.17), l: 0.08, p: p * 0.62, h: 0.71, r: 0.02, t: 'sombre' })), { l: l * 0.6, p: 0.05, h: 0.12, y: 0.5, t: 'sombre' });
  else if (style === 'v') for (const s of [-1, 1]) q.push(...[-1, 1].map((k): Piece => ({ x: s * (l / 2 - 0.5), z: k * p * 0.3, l: 0.06, p: 0.06, h: 0.73, rx: k * -11, r: 0.02, t: 'metal' })), { x: s * (l / 2 - 0.5), l: 0.06, p: p * 0.42, h: 0.05, y: 0.66, t: 'metal' });
  else q.push(...pietement(l, p, 0.71));
  if (l > 2) q.push({ l: 0.42, p: 0.12, h: 0.012, y: 0.75, r: 0.02, t: 'noir' });
  return q;
}
const tableRonde = (d: number, t: Teinte, h = 0.75): Piece[] => [cyl(0, h - 0.035, 0, d, 0.035, t, { b: 0.008 }), cyl(0, 0.02, 0, 0.08, h - 0.05, 'metal'), cyl(0, 0, 0, d * 0.52, 0.02, 'metal', { b: 0.006 })];

// ---- Sièges ----
interface Siege { dos?: number; tete?: boolean; t?: Teinte; bras?: boolean; mesh?: boolean; large?: number; }
function roulettes(): Piece[] {
  const q: Piece[] = [cyl(0, 0.09, 0, 0.055, 0.33, 'noir'), cyl(0, 0.07, 0, 0.1, 0.05, 'noir')];
  for (let i = 0; i < 5; i++) {
    const a = i * 72 + 18, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
    q.push({ x: c * 0.16, z: s * 0.16, y: 0.065, l: 0.29, p: 0.045, h: 0.03, ry: -a, r: 0.012, t: 'noir' }, cyl(c * 0.29, 0, s * 0.29, 0.055, 0.06, 'noir', { b: 0.012 }));
  }
  return q;
}
/** Siège de travail. Le dossier est vers -z, l'utilisateur regarde vers +z. */
function siege({ dos = 0.56, tete = false, t = 'assise', bras = true, mesh = false, large = 0.5 }: Siege = {}): Piece[] {
  const q = roulettes(), dt: Teinte = mesh ? 'noir' : t;
  q.push(
    { l: large, p: 0.49, h: 0.085, y: 0.43, z: 0.02, r: 0.12, b: 0.03, t },
    { l: large - 0.04, p: dos, h: mesh ? 0.035 : 0.075, y: 0.56 + dos / 2, z: -0.27 - dos * 0.07, rx: 82, r: 0.13, b: mesh ? 0.014 : 0.03, t: dt },
    { l: 0.08, p: 0.03, h: 0.3, y: 0.42, z: -0.265, rx: -6, t: 'noir' },
  );
  if (tete) q.push({ l: 0.3, p: 0.17, h: 0.06, y: 0.56 + dos + 0.1, z: -0.33 - dos * 0.1, rx: 82, r: 0.07, b: 0.025, t: dt });
  if (bras) for (const s of [-1, 1]) q.push({ x: s * (large / 2 + 0.035), z: -0.02, l: 0.035, p: 0.05, h: 0.2, y: 0.47, t: 'noir' }, { x: s * (large / 2 + 0.035), z: 0.02, l: 0.07, p: 0.27, h: 0.03, y: 0.66, r: 0.03, b: 0.01, t: 'noir' });
  return q;
}
function visiteur({ luge = false, bras = false, t = 'assise' as Teinte } = {}): Piece[] {
  const q: Piece[] = [
    { l: 0.47, p: 0.46, h: 0.05, y: 0.43, z: 0.02, r: 0.09, b: 0.018, t },
    { l: 0.45, p: 0.36, h: 0.045, y: 0.7, z: -0.25, rx: 80, r: 0.1, b: 0.016, t },
  ];
  for (const s of [-1, 1]) {
    const x = s * 0.235;
    if (luge) q.push({ x, z: 0, l: 0.024, p: 0.5, h: 0.024, r: 0.01, t: 'metal' }, { x, z: 0.23, l: 0.024, p: 0.024, h: 0.45, t: 'metal' }, { x, z: -0.23, l: 0.024, p: 0.024, h: 0.72, rx: -4, t: 'metal' });
    else q.push({ x, z: 0.21, l: 0.026, p: 0.026, h: 0.44, t: 'metal' }, { x, z: -0.21, l: 0.026, p: 0.026, h: 0.74, rx: -5, t: 'metal' });
    if (bras) q.push({ x: s * 0.25, z: -0.02, l: 0.045, p: 0.32, h: 0.025, y: 0.64, r: 0.02, t: 'noir' }, { x: s * 0.25, z: 0.12, l: 0.024, p: 0.024, h: 0.2, y: 0.45, t: 'metal' });
  }
  return q;
}
const tabouret = (dossier: boolean): Piece[] => [...roulettes(), cyl(0, 0.3, 0, 0.05, 0.25, 'metal'), cyl(0, 0.55, 0, 0.38, 0.07, 'assise', { b: 0.02 }),
  ...(dossier ? [{ l: 0.36, p: 0.24, h: 0.045, y: 0.86, z: -0.23, rx: 82, r: 0.09, b: 0.016, t: 'assise' }, { l: 0.05, p: 0.025, h: 0.3, y: 0.55, z: -0.2, t: 'noir' }] as Piece[] : [])];

// ---- Salons ----
function canape(l: number, o: { bras?: boolean; pied?: 'fin' | 'plein'; t?: Teinte; places?: number; haut?: number } = {}): Piece[] {
  const { bras = true, pied = 'fin', t = 'tissu', haut = 0.42 } = o, p = 0.8, e = bras ? 0.14 : 0, n = o.places ?? Math.max(1, Math.round((l - 2 * e) / 0.62)), w = (l - 2 * e) / n;
  const y0 = pied === 'fin' ? 0.15 : 0.05, q: Piece[] = [{ l, p, h: 0.14, y: y0, r: 0.03, b: 0.015, t }];
  for (let i = 0; i < n; i++) {
    const x = -l / 2 + e + w * (i + 0.5);
    q.push({ x, z: 0.06, l: w - 0.012, p: p - 0.14, h: 0.15, y: y0 + 0.14, r: 0.04, b: 0.035, t }, { x, z: -p / 2 + 0.22, l: w - 0.012, p: 0.17, h: haut, y: y0 + 0.27, rx: -9, r: 0.05, b: 0.04, t });
  }
  if (bras) for (const s of [-1, 1]) q.push({ x: s * (l / 2 - e / 2), l: e, p, h: 0.42, y: y0, r: 0.04, b: 0.03, t });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.push(cyl(sx * (l / 2 - 0.09), 0, sz * (p / 2 - 0.09), 0.035, y0, 'metal'));
  return q;
}
function barcelone(): Piece[] {
  const q: Piece[] = [
    { l: 0.72, p: 0.72, h: 0.13, y: 0.33, z: 0.04, rx: -5, r: 0.03, b: 0.035, t: 'tissu' },
    { l: 0.72, p: 0.62, h: 0.12, y: 0.72, z: -0.36, rx: 74, r: 0.03, b: 0.035, t: 'tissu' },
  ];
  for (const s of [-1, 1]) q.push({ x: s * 0.33, z: 0.32, l: 0.018, p: 0.045, h: 0.86, rx: -52, t: 'metal' }, { x: s * 0.33, z: -0.36, l: 0.018, p: 0.045, h: 0.74, rx: 58, t: 'metal' });
  return q;
}

// ---- Accueil, rangement, accessoires ----
function accueil(l: number, p: number, h: number, o: { angle?: boolean; bande?: Teinte } = {}): Piece[] {
  const q: Piece[] = [
    { z: p / 2 - 0.04, l, p: 0.08, h: h - 0.04, r: 0.02, t: 'clair' },
    { z: p / 2 - 0.13, l: l + 0.02, p: 0.3, h: 0.04, y: h - 0.04, r: 0.02, b: 0.006, t: 'bois' },
    { z: -0.04, l: l - 0.06, p: p - 0.08, h: EP, y: 0.716, r: 0.02, t: 'bois' },
    { x: -l / 2 + 0.03, l: 0.05, p: p - 0.05, h: h - 0.04, t: 'clair' }, { x: l / 2 - 0.03, l: 0.05, p: p - 0.05, h: h - 0.04, t: 'clair' },
    { z: p / 2 + 0.006, l: l * 0.62, p: 0.012, h: h * 0.5, y: h * 0.22, x: -l * 0.12, r: 0.004, t: o.bande ?? 'bois' },
    ...ecran(0.1, 0.75, -0.02, 180),
  ];
  return q;
}
function armoire(l: number, p: number, h: number, o: { portes?: number; ouvert?: number; t?: Teinte } = {}): Piece[] {
  const t = o.t ?? 'clair', n = o.portes ?? 2, bas = o.ouvert ? h * (1 - o.ouvert) : h, q: Piece[] = [
    { l: l - 0.04, p: p - 0.04, h: 0.06, t: 'noir' },
    { l, p: p - 0.02, h: bas - 0.08, y: 0.06, z: -0.01, t },
  ];
  for (let i = 0; i < n; i++) q.push({ x: -l / 2 + (l / n) * (i + 0.5), z: p / 2 - 0.012, l: l / n - 0.006, p: 0.02, h: bas - 0.09, y: 0.065, t }, { x: -l / 2 + (l / n) * (i + 0.5) + (i % 2 ? -1 : 1) * (l / n / 2 - 0.05), z: p / 2 + 0.006, l: 0.012, p: 0.014, h: 0.16, y: bas * 0.5, t: 'noir' });
  if (o.ouvert) {
    q.push({ x: -l / 2 + 0.012, l: 0.024, p, h: h - bas, y: bas - 0.02, t }, { x: l / 2 - 0.012, l: 0.024, p, h: h - bas, y: bas - 0.02, t }, { z: -p / 2 + 0.01, l, p: 0.02, h: h - bas, y: bas - 0.02, t: 'bois' });
    const k = Math.max(1, Math.round((h - bas) / 0.38));
    for (let i = 0; i < k; i++) {
      const y = bas - 0.02 + ((h - bas) * i) / k;
      q.push({ l: l - 0.04, p: p - 0.02, h: 0.02, y, t });
      for (let j = 0; j < 6; j++) q.push({ x: -l / 2 + 0.09 + j * 0.055 + (i % 2) * l * 0.4, z: 0.02, l: 0.045, p: 0.24, h: 0.26 - (j % 3) * 0.02, y: y + 0.02, t: (['tissu', 'noir', 'bois', 'clair', 'assise', 'noir'] as Teinte[])[j] });
    }
  }
  q.push({ l: l + 0.01, p: p + 0.01, h: 0.025, y: h - 0.025, r: 0.006, t: 'bois' });
  return q;
}
function caisson(h: number, n: number): Piece[] {
  const q: Piece[] = [{ l: 0.45, p: 0.44, h: h - 0.07, y: 0.05, r: 0.008, t: 'clair' }, { l: 0.45, p: 0.45, h: 0.02, y: h - 0.02, r: 0.008, t: 'bois' }], pas = (h - 0.08) / n;
  for (let i = 0; i < n; i++) q.push({ z: 0.222, l: 0.44, p: 0.016, h: pas - 0.008, y: 0.056 + i * pas, r: 0.004, t: 'clair' }, { z: 0.234, l: 0.12, p: 0.012, h: 0.012, y: 0.056 + (i + 0.72) * pas, t: 'noir' });
  for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) q.push(cyl(x, 0, z, 0.045, 0.05, 'noir'));
  return q;
}
const casiers = (n: number, etages: number, t: Teinte = 'metal'): Piece[] => {
  const w = 0.3, h = 1.8, q: Piece[] = [{ l: n * w, p: 0.48, h: h - 0.1, y: 0.1, t }, { l: n * w - 0.04, p: 0.44, h: 0.1, t: 'noir' }];
  for (let i = 0; i < n; i++) for (let j = 0; j < etages; j++) {
    const hh = (h - 0.12) / etages, x = -n * w / 2 + w * (i + 0.5), y = 0.11 + j * hh;
    q.push({ x, z: 0.246, l: w - 0.012, p: 0.014, h: hh - 0.012, y, r: 0.004, t: (i + j) % 3 ? t : 'tissu' }, { x: x + 0.1, z: 0.257, l: 0.02, p: 0.014, h: 0.07, y: y + hh * 0.5, t: 'noir' });
  }
  return q;
};
const separation = (mobile: boolean): Piece[] => [
  { l: 1, p: 0.045, h: 1.32, y: 0.08, r: 0.02, b: 0.008, t: 'tissu' },
  ...[-0.42, 0.42].flatMap((x): Piece[] => [{ x, l: 0.05, p: mobile ? 0.46 : 0.32, h: 0.03, y: mobile ? 0.055 : 0, r: 0.012, t: 'metal' }, { x, l: 0.04, p: 0.04, h: 0.1, t: 'metal', y: 0.02 }, ...(mobile ? [-0.2, 0.2].map((z) => cyl(x, 0, z, 0.055, 0.055, 'noir')) : [])]),
];
const portemanteau = (n: number): Piece[] => [cyl(0, 0, 0, 0.38, 0.025, 'metal', { b: 0.008 }), cyl(0, 0.02, 0, 0.04, 1.72, 'metal'), ...Array.from({ length: n }, (_, i): Piece => ({ y: 1.5 + (i % 2) * 0.13, l: 0.02, p: 0.02, h: 0.24, rz: 48, ry: (360 / n) * i, r: 0.01, t: i % 2 ? 'metal' : 'bois' }))];

export const plante = (h = 1.2): Piece[] => {
  const q: Piece[] = [cyl(0, 0, 0, 0.34, 0.34, 'pot', { f: 0.74, b: 0.01 })];
  for (let i = 0; i < 13; i++) q.push({ y: 0.3, l: 0.1, p: 0.012, h: (h - 0.3) * (0.62 + 0.38 * ((i * 7) % 5) / 4), rx: 10 + (i * 11) % 28, ry: i * 137.5, r: 0.005, f: 0.35, t: 'plante' });
  return q;
};
const uzero = (): Piece[] => { // table en U 4,80 x 3,20
  const L = 4.8, P = 3.2, e = 0.75;
  return [{ l: L, p: e, h: 0.04, y: 0.71, z: -P / 2 + e / 2, r: 0.03, b: 0.006, t: 'bois' }, ...[-1, 1].flatMap((s): Piece[] => [{ x: s * (L / 2 - e / 2), z: e / 2, l: e, p: P - e, h: 0.04, y: 0.71, r: 0.03, b: 0.006, t: 'bois' }, { x: s * (L / 2 - 0.1), z: 0, l: 0.05, p: P - 0.3, h: 0.71, t: 'sombre' }]), { z: -P / 2 + 0.1, l: L - 0.3, p: 0.05, h: 0.71, t: 'sombre' }];
};

/** Un modèle par identifiant de produit. */
export const MODELES: Record<string, () => Piece[]> = {
  plante: () => plante(1.35),
  'bureau-horizon': () => direction(2.2, 0.9, { retour: [2, 0.65, 0.6], voile: 'bois' }),
  'bureau-u0': () => direction(2.4, 0.9, { retour: [1.6, 0.5, 0.6], pied: 'clair', voile: 'clair' }),
  'bureau-white': () => malaga('bois', false, 'clair'),
  'bureau-malaga': () => malaga('bois'),
  'bureau-malaga-verre': () => malaga('metal', true),
  'bureau-malaga-emaille': () => malaga('sombre'),
  'bureau-miami': () => direction(2.4, 0.9, { voile: 'clair', pied: 'clair' }),
  'bureau-eleganza': () => direction(2.2, 0.9, { pied: 'clair' }),
  'bureau-pingouin': () => poste(1.8, 0.9, undefined, 'bois', 'metal'),
  'bureau-square': () => poste(1.8, 0.9, [0.9, 0.6]),
  'bureau-cube': () => poste(1.8, 0.9),
  'bureau-cube-verre': () => poste(1.8, 0.9, undefined, 'noir', 'metal'),
  'bureau-spline': () => poste(2.2, 0.9, undefined, 'bois', 'clair'),
  'bureau-uno': () => poste(1.5, 0.75),
  'bureau-uno0': () => poste(1.5, 0.75, [0.9, 0.45]),
  'bureau-outline': () => poste(1.5, 0.75, [0.9, 0.45], 'clair'),
  'bureau-line2': () => poste(1.8, 0.9, undefined, 'clair'),
  'bench-primavera-6': () => bench(3.64, 1.22, 3),
  'bench-primavera-4': () => bench(2.42, 1.22, 2),
  'bench-malaga': () => bench(3, 1.5, 2),
  'reunion-horizon': () => tableRect(2.4, 1.2, 'bois', 'panneaux'),
  'reunion-sky': () => tableRect(4, 1.4, 'bois', 'v'),
  'reunion-u0': uzero,
  'reunion-flash': () => tableRect(3.6, 1.2, 'bois', 'v'),
  'reunion-cube': () => tableRect(2.2, 0.9),
  'reunion-malaga': () => tableRonde(1.2, 'bois'),
  'reunion-biscotto': () => tableRonde(1.2, 'clair'),
  'reunion-quadra': () => [{ l: 1.2, p: 1.2, h: 0.035, y: 0.715, r: 0.03, b: 0.006, t: 'bois' }, cyl(0, 0.02, 0, 0.09, 0.7, 'noir'), { l: 0.62, p: 0.62, h: 0.025, r: 0.03, b: 0.006, t: 'noir' }],
  'reunion-medi-art': () => tableRect(1.8, 0.9, 'clair', 'panneaux'),
  'reunion-uno': () => tableRect(3, 1.2),
  'basse-horizon': () => [{ l: 0.6, p: 0.6, h: 0.035, y: 0.365, r: 0.005, b: 0.004, t: 'bois' }, ...[-1, 1].map((s): Piece => ({ x: s * 0.275, l: 0.03, p: 0.56, h: 0.365, t: 'clair' })), { l: 0.54, p: 0.02, h: 0.2, y: 0.16, t: 'clair' }],
  'basse-malaga': () => [{ l: 0.6, p: 0.6, h: 0.035, y: 0.365, r: 0.005, b: 0.004, t: 'bois' }, ...[-1, 1].flatMap((s) => [{ x: s * 0.25, l: 0.03, p: 0.53, h: 0.03, t: 'noir' }, { x: s * 0.25, y: 0.335, l: 0.03, p: 0.53, h: 0.03, t: 'noir' }, ...[-1, 1].map((k): Piece => ({ x: s * 0.25, z: k * 0.25, l: 0.03, p: 0.03, h: 0.365, t: 'noir' }))] as Piece[])],
  'appoint-deporativo': () => [{ l: 0.5, p: 0.4, h: 0.025, y: 0.575, r: 0.05, b: 0.005, t: 'bois' }, { x: -0.2, l: 0.03, p: 0.3, h: 0.575, t: 'metal' }, { l: 0.44, p: 0.34, h: 0.02, r: 0.03, t: 'metal' }],
  'accueil-outline': () => accueil(1.4, 0.7, 1.1),
  'accueil-square': () => accueil(1.8, 0.75, 1.15, { bande: 'bois' }),
  'accueil-prime': () => accueil(1.6, 0.75, 1.15, { bande: 'sombre' }),
  'accueil-prime-plus': () => accueil(3.2, 0.75, 1.15),
  'blocs-quatro-tre': () => [...placer(caisson(0.75, 4), -0.26, 0), ...placer(caisson(0.6, 3), 0.26, 0)],
  'element-momento': () => [...placer(armoire(0.9, 0.45, 2, { ouvert: 0.6 }), -0.46, 0), ...placer(armoire(0.9, 0.45, 1.2, {}), 0.46, 0)],
  'momento-bas': () => armoire(0.9, 0.45, 1.2),
  'armoire-pm2': () => armoire(1.2, 0.45, 1.05),
  'casiers-bdc': () => casiers(4, 4, 'clair'),
  'vestiaire-met': () => casiers(3, 1),
  ...Object.fromEntries((['leonardo', 'makkan', 'geox', 'gucci', 'tekna-gm', 'reflex-gm', 'gts-gm', 'avion-gm', 'rome-gm', 'zaira', 'kuala'] as const).map((k, i) => [k, () => siege({ dos: 0.62 + (i % 3) * 0.03, tete: i % 2 === 0, t: i % 3 === 1 ? 'noir' : 'assise', large: 0.52 })])),
  'tekna-pm': () => siege({ dos: 0.52, large: 0.52 }),
  'free-pm': () => siege({ dos: 0.5, mesh: true }),
  'hogan-pm': () => siege({ dos: 0.5, t: 'noir', large: 0.52 }),
  'new-mirage-mesh': () => siege({ dos: 0.6, tete: true, mesh: true }),
  'lyda-pm-luge': () => visiteur({ luge: true, bras: true }),
  'rome-pm-luge': () => visiteur({ luge: true, bras: true, t: 'noir' }),
  ...Object.fromEntries((['infotek', 'atlanta', 'ariel', 'opera', 'design', 'nevada', 'milano', 'bologne', 'sygma-tr', 'layer-tr', 'torino', 'sky', 'costa'] as const).map((k, i) => [k, () => siege({ dos: 0.46 + (i % 3) * 0.04, mesh: i % 3 !== 1, bras: i % 4 !== 3, t: 'assise' })])),
  ...Object.fromEntries((['sygma', 'iso', 'square', 'magix', 'urbain-mesh', 'flash', 'moon', 'layer', 'smart'] as const).map((k, i) => [k, () => visiteur({ bras: i % 3 === 2, t: i % 4 === 1 ? 'noir' : 'assise' })])),
  'bologne-luge': () => visiteur({ luge: true, bras: true }),
  'torino-luge': () => visiteur({ luge: true }),
  confort: () => tabouret(true), primo: () => tabouret(true), 'tulip-pompe': () => tabouret(false), 'tulip-archi': () => tabouret(true),
  'salon-barcelone': barcelone,
  'salon-costa': () => canape(1.6),
  'salon-plaza': () => canape(1.8, { pied: 'plein' }),
  'salon-square': () => canape(0.85, { places: 1 }),
  'salon-squadra': () => canape(1.5, { bras: false }),
  'salon-lombard': () => canape(1.9, { haut: 0.52 }),
  'banquette-ala': () => canape(1.8, { bras: false, places: 3, haut: 0.36 }),
  'banquette-iso': () => [-0.55, 0, 0.55].flatMap((x) => placer(visiteur().filter((p) => p.t === 'assise'), x, 0)).concat([{ l: 1.6, p: 0.06, h: 0.05, y: 0.36, t: 'metal' }, ...[-0.6, 0.6].map((x): Piece => ({ x, l: 0.05, p: 0.45, h: 0.03, t: 'metal' })), ...[-0.6, 0.6].map((x): Piece => ({ x, l: 0.05, p: 0.05, h: 0.38, t: 'metal' }))]),
  'separation-mobile': () => separation(true),
  'separation-fixe': () => separation(false),
  'coffre-k140': () => [{ l: 0.42, p: 0.56, h: 0.8, r: 0.02, b: 0.006, t: 'sombre' }, { z: 0.283, l: 0.36, p: 0.012, h: 0.72, y: 0.04, t: 'noir' }, cyl(0.08, 0.42, 0.29, 0.09, 0.03, 'metal', { rx: 90 })],
  'repose-pieds': () => [{ l: 0.45, p: 0.34, h: 0.03, y: 0.08, rx: 14, r: 0.02, t: 'noir' }, { l: 0.4, p: 0.22, h: 0.03, t: 'metal' }, { l: 0.3, p: 0.04, h: 0.08, t: 'metal' }],
  corbeille: () => [cyl(0, 0, 0, 0.28, 0.32, 'metal', { f: 0.8 }), cyl(0, 0.315, 0, 0.25, 0.007, 'noir')],
  moro: () => portemanteau(6), apolloni: () => portemanteau(8), capitani: () => portemanteau(4),
};
