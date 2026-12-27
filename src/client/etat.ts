import { LIMITES, type Besoin } from '../plan/implanter';
import { DEFAUT } from './vues';
/** Le plan tient dans l'adresse : on peut l'envoyer à un collègue ou à Office Prime. */
export interface Etat extends Besoin { bois: number; tissu: number; }
export const BOIS = [['Chêne', '#d2a877'], ['Blanc', '#eeeef3'], ['Noyer', '#8a5f45'], ['Graphite', '#55566a']] as const;
export const TISSUS = [['Bleu', '#3c4bc4', '#7f8fd6'], ['Vert sauge', '#5f8a72', '#9dbaa8'], ['Moutarde', '#d9a02c', '#e9c679'], ['Gris', '#5b5d70', '#a3a6b8'], ['Bordeaux', '#8c2f45', '#bd7486']] as const;
export const versAdresse = (e: Etat) => `p=${e.personnes}&d=${e.directions}&z=${+e.reunion}${+e.accueil}${+e.detente}${e.surface ? `&s=${e.surface}` : ''}${e.bois ? `&b=${e.bois}` : ''}${e.tissu ? `&t=${e.tissu}` : ''}`;
const borne = (v: string | null, min: number, max: number, d: number) => { const n = Math.round(Number(v)); return v === null || v === '' || !Number.isFinite(n) ? d : Math.min(max, Math.max(min, n)); };
export function depuisAdresse(h: string): Etat {
  const q = new URLSearchParams(h.replace(/^#/, '')), z = /^[01]{3}$/.test(q.get('z') ?? '') ? q.get('z')! : `${+DEFAUT.reunion}${+DEFAUT.accueil}${+DEFAUT.detente}`;
  const personnes = borne(q.get('p'), LIMITES.min, LIMITES.max, DEFAUT.personnes);
  return { personnes, directions: Math.min(personnes, borne(q.get('d'), 0, 3, DEFAUT.directions)), reunion: z[0] === '1', accueil: z[1] === '1', detente: z[2] === '1', surface: borne(q.get('s'), 0, 2000, 0) || undefined, bois: borne(q.get('b'), 0, BOIS.length - 1, 0), tissu: borne(q.get('t'), 0, TISSUS.length - 1, 0) };
}
export const palette = (e: { bois: number; tissu: number }) => ({ bois: BOIS[e.bois][1], assise: TISSUS[e.tissu][1], tissu: TISSUS[e.tissu][2] });
