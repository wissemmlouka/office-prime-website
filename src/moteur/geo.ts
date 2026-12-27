/** Petites pièces de géométrie : tout le mobilier est fait de plaques arrondies. Unités : mètres. */
export type Teinte = 'bois' | 'clair' | 'sombre' | 'metal' | 'tissu' | 'assise' | 'noir' | 'plante' | 'pot' | 'sol' | 'tapis' | 'mur' | 'ecran';
export const TEINTES: Teinte[] = ['bois', 'clair', 'sombre', 'metal', 'tissu', 'assise', 'noir', 'plante', 'pot', 'sol', 'tapis', 'mur', 'ecran'];

export interface Piece {
  /** Centre de la base. */
  x?: number; y?: number; z?: number;
  /** Largeur (x), profondeur (z), hauteur (y). */
  l: number; p: number; h: number;
  /** Rayon des angles vus du dessus, et arrondi des arêtes. */
  r?: number; b?: number;
  /** Échelle de la base : 0.6 donne un pied fuselé. */
  f?: number;
  /** Rotations en degrés autour du centre de la base. */
  rx?: number; ry?: number; rz?: number;
  t: Teinte;
  /** Panneau vitré, dessiné en transparence. */
  verre?: boolean;
}

export interface Maillage { plein: Float32Array; verre: Float32Array; }
export const PAS = 7; // position, normale, teinte

type V = [number, number, number];

function contour(l: number, p: number, r: number, n: number): [number, number, number, number][] {
  const o: [number, number, number, number][] = [];
  const R = Math.min(r, l / 2, p / 2);
  const coins: [number, number, number][] = [[l / 2 - R, p / 2 - R, 0], [-l / 2 + R, p / 2 - R, 90], [-l / 2 + R, -p / 2 + R, 180], [l / 2 - R, -p / 2 + R, 270]];
  for (const [cx, cz, a0] of coins) {
    if (R < 1e-4) {
      for (const a of [a0, a0 + 90]) o.push([cx, cz, Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]);
      continue;
    }
    for (let i = 0; i <= n; i++) {
      const a = (a0 + (90 * i) / n) * Math.PI / 180;
      o.push([cx + R * Math.cos(a), cz + R * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
  }
  return o;
}

function plaque(q: Piece, out: number[]) {
  const { l, p, h, r = 0, b = 0, f = 1 } = q;
  const n = r > 0.25 ? 10 : r > 0.06 ? 6 : r > 0 ? 3 : 1;
  const c = contour(l, p, r, n), k = c.length;
  const s = TEINTES.indexOf(q.t);
  const [ax, ay, az] = [q.rx ?? 0, q.ry ?? 0, q.rz ?? 0].map((d) => d * Math.PI / 180) as V;
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay), Math.cos(az), Math.sin(az)];
  const tourne = ([x, y, z]: V): V => {
    [y, z] = [y * cx - z * sx, y * sx + z * cx];
    [x, y] = [x * cz - y * sz, x * sz + y * cz];
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    return [x, y, z];
  };
  const pousse = (pos: V, nor: V) => {
    const P = tourne(pos), N = tourne(nor);
    out.push(P[0] + (q.x ?? 0), P[1] + (q.y ?? 0), P[2] + (q.z ?? 0), N[0], N[1], N[2], s);
  };
  // Quatre anneaux : dessous, bas du flanc, haut du flanc, dessus. Les normales mélangées arrondissent l'arête.
  const an: { y: number; e: number; n: (i: number) => V; k: number }[] = [
    { y: 0, e: b, n: () => [0, -1, 0], k: f },
    { y: b, e: 0, n: (i) => [c[i][2], 0, c[i][3]], k: f },
    { y: h - b, e: 0, n: (i) => [c[i][2], 0, c[i][3]], k: 1 },
    { y: h, e: b, n: () => [0, 1, 0], k: 1 },
  ];
  const pt = (a: number, i: number): V => [(c[i][0] - c[i][2] * an[a].e) * an[a].k, an[a].y, (c[i][1] - c[i][3] * an[a].e) * an[a].k];
  for (let a = 0; a < 3; a++) {
    if (a !== 1 && b === 0) continue;
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k;
      const A = pt(a, i), B = pt(a, j), C = pt(a + 1, j), D = pt(a + 1, i);
      const nA = an[a].n(i), nB = an[a].n(j), nC = an[a + 1].n(j), nD = an[a + 1].n(i);
      pousse(A, nA); pousse(D, nD); pousse(C, nC);
      pousse(A, nA); pousse(C, nC); pousse(B, nB);
    }
  }
  for (const a of [0, 3]) {
    const N: V = [0, a ? 1 : -1, 0];
    for (let i = 1; i < k - 1; i++) {
      pousse(pt(a, 0), N);
      if (a) { pousse(pt(a, i + 1), N); pousse(pt(a, i), N); } else { pousse(pt(a, i), N); pousse(pt(a, i + 1), N); }
    }
  }
}

export function mailler(pieces: Piece[]): Maillage {
  const a: number[] = [], v: number[] = [];
  for (const p of pieces) plaque(p, p.verre ? v : a);
  return { plein: new Float32Array(a), verre: new Float32Array(v) };
}
