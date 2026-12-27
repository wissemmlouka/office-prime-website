import { expect, it } from 'vitest';
import { photos } from '../src/data/photos';
import { PRODUITS, RAYONS, du, en3d, parId } from '../src/data/catalogue';
import { MODELES } from '../src/moteur/meubles';
import { mailler, PAS } from '../src/moteur/geo';
import { EMPRISE } from '../src/plan/implanter';

it('catalogue cohérent', () => {
  expect(new Set(PRODUITS.map((p) => p.id)).size).toBe(PRODUITS.length);
  for (const r of RAYONS) { expect(du(r.id).length, r.id).toBeGreaterThan(0); expect(parId.has(r.phare), r.phare).toBe(true); }
  for (const p of PRODUITS) { expect(photos(p.id).length, p.id).toBeGreaterThan(0); if (en3d(p)) expect(MODELES[p.id], p.id).toBeTypeOf('function'); }
  for (const id of Object.keys(EMPRISE)) if (id !== 'plante') expect(parId.has(id), id).toBe(true);
});

it('les modèles 3D respectent les dimensions publiées', () => {
  const ecarts: string[] = [];
  for (const p of PRODUITS) {
    if (!p.dim || ['element-momento', 'blocs-quatro-tre'].includes(p.id)) continue; // deux éléments côte à côte
    const v = mailler(MODELES[p.id]()), d = [...v.plein, ...v.verre]; let l = [1e9, -1e9];
    for (let i = 0; i < d.length; i += PAS) l = [Math.min(l[0], d[i]), Math.max(l[1], d[i])];
    if (Math.abs((l[1] - l[0]) * 1000 - p.dim[0]) > 60) ecarts.push(`${p.id} ${(l[1] - l[0]).toFixed(2)}`);
  }
  expect(ecarts).toEqual([]);
});
