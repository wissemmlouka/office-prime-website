import { describe, expect, it } from 'vitest';
import { EMPRISE, implanter, LIMITES, type Besoin, type Meuble } from '../src/plan/implanter';
import { MODELES } from '../src/moteur/meubles';
import { mailler } from '../src/moteur/geo';

const boite = (m: Meuble) => { const [l, p] = EMPRISE[m.modele]; const a = m.ry * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return [(l * c + p * s) / 2, (l * s + p * c) / 2]; };
const cas: (Besoin & { plus: number })[] = [];
for (let personnes = LIMITES.min; personnes <= LIMITES.max; personnes++) for (const directions of [0, 1, 3]) for (const o of [0, 1, 2, 3, 4, 5, 6, 7]) for (const plus of [0, 1.4]) cas.push({ personnes, directions, reunion: !!(o & 1), accueil: !!(o & 2), detente: !!(o & 4), plus });

describe('implantation', { timeout: 60000 }, () => {
  it('place tout le monde, dans les murs et sans collision', () => {
    const erreurs: string[] = [];
    for (const { plus, ...b } of cas) {
      let p = implanter(b); if (plus) p = implanter({ ...b, surface: Math.round(p.mini * plus) });
      const id = JSON.stringify({ ...b, plus });
      expect(p.postes, id).toBeGreaterThanOrEqual(b.personnes);
      expect(p.zones.some((z) => z.nom === 'Réunion'), id).toBe(b.reunion);
      expect(p.zones.some((z) => z.nom === 'Accueil'), id).toBe(b.accueil);
      expect(p.zones.some((z) => z.nom === 'Détente'), id).toBe(b.detente);
      expect(new Set(p.meubles.map((m) => m.cle)).size, id).toBe(p.meubles.length);
      const bs = p.meubles.map((m) => ({ m, b: boite(m) }));
      const choc: string[] = [];
      for (const { m, b: [w, d] } of bs) if (m.x - w < -0.02 || m.x + w > p.l + 0.02 || m.z - d < -0.02 || m.z + d > p.p + 0.02) choc.push(`${m.cle} hors murs`);
      const assis = (m: Meuble) => /s\d*[a-z]?$|^dirv|^accs/.test(m.cle); // un siège se glisse sous sa table
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const A = bs[i], B = bs[j]; if (assis(A.m) !== assis(B.m) && A.m.cle.slice(0, 2) === B.m.cle.slice(0, 2)) continue;
        if (Math.abs(A.m.x - B.m.x) < A.b[0] + B.b[0] - 0.12 && Math.abs(A.m.z - B.m.z) < A.b[1] + B.b[1] - 0.12) choc.push(`${A.m.cle} touche ${B.m.cle}`);
      }
      if (choc.length) erreurs.push(`${id} ${choc.slice(0, 3).join(', ')}`);
    }
    expect(erreurs).toEqual([]);
  });
});

it('tous les modèles se maillent sans valeur invalide', () => {
  for (const [k, f] of Object.entries(MODELES)) { const { plein, verre } = mailler(f()); expect(plein.length, k).toBeGreaterThan(0); expect([...plein, ...verre].every(Number.isFinite), k).toBe(true); }
});
