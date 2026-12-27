import { LIMITES, type Besoin } from '../plan/implanter';
import { DEFAUT } from './vues';
/** Le plan tient dans l'adresse : on peut l'envoyer à un collègue ou à Office Prime. */
export interface Etat extends Besoin { bois: number; tissu: number; }
export const BOIS = [['Chêne', '#d2a877'], ['Blanc', '#eeeef3'], ['Noyer', '#8a5f45'], ['Graphite', '#55566a']] as const;
export const TISSUS = [['Orange', '#ec6031', '#69b4de'], ['Bleu', '#2178b5', '#8cc4e4'], ['Noir', '#2c2e37', '#8f949f'], ['Vert', '#6fae3c', '#b5d596'], ['Gris', '#7c818d', '#b6bac3']] as const;
export const versAdresse = (e: Etat) => `p=${e.personnes}&d=${e.directions}&z=${+e.reunion}${+e.accueil}${+e.detente}${e.surface ? `&s=${e.surface}` : ''}${e.bois ? `&b=${e.bois}` : ''}${e.tissu ? `&t=${e.tissu}` : ''}`;
const borne = (v: string | null, min: number, max: number, d: number) => { const n = Math.round(Number(v)); return v === null || v === '' || !Number.isFinite(n) ? d : Math.min(max, Math.max(min, n)); };
export function depuisAdresse(h: string): Etat {
  const q = new URLSearchParams(h.replace(/^#/, '')), z = /^[01]{3}$/.test(q.get('z') ?? '') ? q.get('z')! : `${+DEFAUT.reunion}${+DEFAUT.accueil}${+DEFAUT.detente}`;
  const personnes = borne(q.get('p'), LIMITES.min, LIMITES.max, DEFAUT.personnes);
  return { personnes, directions: Math.min(personnes, borne(q.get('d'), 0, 3, DEFAUT.directions)), reunion: z[0] === '1', accueil: z[1] === '1', detente: z[2] === '1', surface: borne(q.get('s'), 0, 2000, 0) || undefined, bois: borne(q.get('b'), 0, BOIS.length - 1, 0), tissu: borne(q.get('t'), 0, TISSUS.length - 1, 0) };
}
export const palette = (e: { bois: number; tissu: number }) => ({ bois: BOIS[e.bois][1], assise: TISSUS[e.tissu][1], tissu: TISSUS[e.tissu][2] });
