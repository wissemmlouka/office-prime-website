import type { Objet, Piece3D } from '../moteur/scene';
/** Le catalogue rangé par lieu. Chaque lieu a sa scène, dessinée par tools/rendus.mjs. */
export interface Espace { id: string; nom: string; texte: string; rayons: string[]; salle: Piece3D; objets: Objet[]; }
const o = (modele: string, x: number, z: number, ry = 0): Objet => ({ cle: `${modele}${x}${z}`, modele, x, z, ry });
export const ESPACES: Espace[] = [
  { id: 'plateau', nom: 'Le plateau', texte: 'Benches pour quatre ou six, bureaux individuels, sièges à roulettes et séparations.', rayons: ['call-center', 'bureaux-operateurs', 'bureaux-cadre', 'sieges-cadres'],
    salle: { l: 6.4, p: 4.4, murs: true }, objets: [o('bench-primavera-6', 3.3, 2.2), ...[2.1, 3.3, 4.5].flatMap((x) => [o('infotek', x, 1.22), o('infotek', x, 3.18, 180)]), o('momento-bas', 0.3, 1.4, 90), o('momento-bas', 0.3, 2.32, 90), o('plante', 0.35, 3.4)] },
  { id: 'direction', nom: 'Le bureau de direction', texte: 'Un grand plateau, son retour, un siège à haut dossier et deux places en face.', rayons: ['bureaux-direction', 'sieges-direction', 'chaises-visiteurs'],
    salle: { l: 4.6, p: 4, murs: true, tapis: [{ x: 2.4, z: 2.3, l: 3.2, p: 2.6 }] }, objets: [o('bureau-horizon', 2.35, 1.75), o('tekna-gm', 2.45, 0.85, 8), o('bologne-luge', 1.95, 2.85, 180), o('bologne-luge', 2.8, 2.85, 188), o('element-momento', 3.6, 0.3), o('plante', 4.2, 3.4)] },
  { id: 'reunion', nom: 'La salle de réunion', texte: 'Tables pour quatre à douze personnes, et les chaises qui vont autour.', rayons: ['tables-reunion', 'chaises-visiteurs'],
    salle: { l: 5.6, p: 4, murs: true, tapis: [{ x: 2.8, z: 2, l: 4.3, p: 3.1 }] }, objets: [o('reunion-horizon', 2.8, 2), ...[2, 2.8, 3.6].flatMap((x) => [o('sygma', x, 1.12), o('sygma', x, 2.88, 180)]), o('sygma', 1.28, 2, 90), o('sygma', 4.32, 2, -90), o('plante', 0.4, 0.4)] },
  { id: 'accueil', nom: 'L’accueil', texte: 'Desk de réception, banquettes d’attente et tables basses.', rayons: ['accueil', 'salons', 'tables-basses'],
    salle: { l: 5.4, p: 4, murs: true }, objets: [o('accueil-square', 3.7, 1.7), o('infotek', 3.7, 0.95), o('banquette-iso', 0.5, 1.9, 90), o('basse-horizon', 1.55, 2.9), o('plante', 0.45, 0.5), o('plante', 5, 1.9)] },
  { id: 'detente', nom: 'Le coin détente', texte: 'Canapés, fauteuils et tables d’appoint pour souffler ou recevoir autrement.', rayons: ['salons', 'tables-basses'],
    salle: { l: 4.6, p: 3.8, murs: true, tapis: [{ x: 2.3, z: 1.9, l: 3.3, p: 2.7 }] }, objets: [o('salon-lombard', 2.3, 0.75), o('salon-barcelone', 1.05, 2.45, 130), o('salon-barcelone', 3.55, 2.45, 230), o('basse-horizon', 2.05, 1.85), o('basse-malaga', 2.68, 1.85), o('plante', 4.1, 0.5)] },
  { id: 'rangement', nom: 'Le rangement et l’atelier', texte: 'Armoires, casiers, vestiaires, sièges d’atelier et accessoires.', rayons: ['rangements', 'sieges-atelier', 'accessoires'],
    salle: { l: 5, p: 3.4, murs: true }, objets: [o('casiers-bdc', 0.85, 0.28), o('vestiaire-met', 2.0, 0.28), o('armoire-pm2', 3.2, 0.28), o('blocs-quatro-tre', 4.4, 0.32), o('bureau-uno', 2.9, 2.3), o('confort', 2.9, 1.6), o('separation-mobile', 0.9, 2.2, 60)] },
];
