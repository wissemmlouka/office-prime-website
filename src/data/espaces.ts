/** Le catalogue rangé par lieu. photo : identifiant et numéro d'une photo du catalogue. */
export interface Espace { id: string; nom: string; texte: string; rayons: string[]; photo: [string, number]; }
export const ESPACES: Espace[] = [
  { id: 'plateau', nom: 'Le plateau', texte: 'Benches pour quatre ou six, bureaux individuels et sièges à roulettes.', rayons: ['call-center', 'bureaux-operateurs', 'bureaux-cadre', 'sieges-cadres'], photo: ['bench-primavera-6', 0] },
  { id: 'direction', nom: 'Le bureau de direction', texte: 'Un grand plateau, son retour et un siège à haut dossier.', rayons: ['bureaux-direction', 'sieges-direction'], photo: ['bureau-malaga', 1] },
  { id: 'reunion', nom: 'La salle de réunion', texte: 'Tables rondes, carrées, longues ou en U, et les chaises qui vont autour.', rayons: ['tables-reunion', 'chaises-visiteurs'], photo: ['ambiance', 0] },
  { id: 'accueil', nom: 'L’accueil', texte: 'Le premier meuble que voient vos visiteurs.', rayons: ['accueil', 'tables-basses'], photo: ['accueil-square', 1] },
  { id: 'detente', nom: 'Le salon', texte: 'Canapés, fauteuils et banquettes pour attendre ou recevoir.', rayons: ['salons', 'tables-basses'], photo: ['salon-squadra', 0] },
  { id: 'rangement', nom: 'Le rangement et l’atelier', texte: 'Armoires, vestiaires, sièges d’atelier et accessoires.', rayons: ['rangements', 'sieges-atelier', 'accessoires'], photo: ['element-momento', 1] },
];
