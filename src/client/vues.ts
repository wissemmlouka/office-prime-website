import type { Scene } from '../moteur/scene';
import type { Besoin, Plan } from '../plan/implanter';

/** Plan montré à l'ouverture : son image fixe est produite par tools/rendus.mjs. */
export const DEFAUT: Besoin = { personnes: 18, directions: 2, reunion: true, accueil: true, detente: true };
export const YAW = 0.6, PITCH = 0.68;

export function montrerPlan(s: Scene, p: Plan) {
  s.salle({ l: p.l, p: p.p, murs: true, cloisons: p.cloisons, tapis: p.tapis });
  s.objets(p.meubles);
}
/** Un produit seul, centré sur un socle. */
export function vueProduit(s: Scene, id: string) {
  const [min, max] = s.boite(id), m = 0.18, l = max[0] - min[0] + 2 * m, p = max[2] - min[2] + 2 * m;
  s.salle({ l, p });
  s.objets([{ cle: id, modele: id, x: m - min[0], z: m - min[2] }]);
  return { min: [m, 0, m], max: [l - m, max[1], p - m] };
}
