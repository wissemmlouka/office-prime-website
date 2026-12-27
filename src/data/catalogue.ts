/** Catalogue relevé sur officeprime.tn et dans catalogue_OP.pdf. Dimensions en mm : longueur, profondeur, hauteur. */
export interface Produit { id: string; nom: string; rayon: string; dim?: [number, number, number]; diam?: boolean; plus?: string[]; ancien?: string; type: string; }
export interface Rayon { id: string; nom: string; court: string; type: string; phare: string; ancien: string; intro: string; }

const R = (id: string, nom: string, court: string, type: string, phare: string, ancien: string, intro: string): Rayon => ({ id, nom, court, type, phare, ancien, intro });
export const RAYONS: Rayon[] = [
  R('bureaux-direction', 'Bureaux de direction', 'Direction', 'Bureau de direction', 'bureau-horizon', 'bureaux_direction', 'De grands plateaux de 2,20 m à 2,40 m, avec un retour pour garder les dossiers à portée de main.'),
  R('bureaux-cadre', 'Bureaux cadre', 'Cadre', 'Bureau cadre', 'bureau-square', 'bureaux_cadre', 'Des bureaux individuels de 1,80 m à 2,20 m pour les responsables et les chefs d’équipe.'),
  R('bureaux-operateurs', 'Bureaux opérateurs', 'Opérateurs', 'Bureau opérateur', 'bureau-uno', 'bureaux_operateurs', 'Les postes de tous les jours, simples à aligner et à compléter.'),
  R('call-center', 'Benches et call center', 'Call center', 'Bench', 'bench-primavera-6', 'call_center', 'Quatre ou six personnes face à face autour d’un même piètement : la façon la plus dense d’équiper un plateau.'),
  R('tables-reunion', 'Tables de réunion', 'Réunion', 'Table de réunion', 'reunion-horizon', 'tables_reunion', 'De la table ronde de 1,20 m à la table en U de 4,80 m.'),
  R('tables-basses', 'Tables basses', 'Tables basses', 'Table basse', 'basse-horizon', 'tables_basses', 'Pour l’accueil, le salon d’attente ou le coin détente.'),
  R('accueil', 'Desks de réception', 'Accueil', 'Desk de réception', 'accueil-square', 'desk_reception', 'Le premier meuble que voient vos visiteurs.'),
  R('rangements', 'Rangements et tiroirs', 'Rangement', 'Rangement', 'element-momento', 'rangement_tiroirs', 'Caissons, éléments hauts et bas, armoires et vestiaires.'),
  R('sieges-direction', 'Sièges de direction', 'Sièges direction', 'Siège de direction', 'tekna-gm', 'sieges_direction', 'Dossiers hauts et modèles sur luge pour les bureaux de direction.'),
  R('sieges-cadres', 'Sièges cadres', 'Sièges cadres', 'Siège cadre', 'infotek', 'sieges_cadres', 'Les sièges à roulettes des postes de travail.'),
  R('chaises-visiteurs', 'Chaises visiteurs', 'Visiteurs', 'Chaise visiteur', 'sygma', 'chaises_visiteurs', 'Pour la salle de réunion, l’attente et le face-à-face.'),
  R('sieges-atelier', 'Sièges d’atelier', 'Atelier', 'Siège d’atelier', 'confort', 'sieges_atelier', 'Assises réglables pour l’atelier, le laboratoire et le comptoir.'),
  R('salons', 'Salons et banquettes', 'Salons', 'Salon', 'salon-costa', 'banquettes_salons', 'Canapés, fauteuils et banquettes d’attente.'),
  R('accessoires', 'Accessoires', 'Accessoires', 'Accessoire', 'separation-mobile', 'accessoires', 'Séparations, coffre, portemanteaux et le reste.'),
];

type L = [string, string, ([number, number, number] | null)?, string?, string[]?, string?];
const liste = (rayon: string, ls: L[]): Produit[] => ls.map(([id, nom, dim, ancien, plus, type]) => ({ id, nom, rayon, dim: dim ?? undefined, ancien, plus, type: type ?? RAYONS.find((r) => r.id === rayon)!.type }));

export const PRODUITS: Produit[] = [
  ...liste('bureaux-direction', [
    ['bureau-horizon', 'Horizon', [2200, 900, 750], 'bureau_horizon', ['Retour : 2000 × 650 × 600 mm']],
    ['bureau-u0', 'U.0', [2400, 900, 750], 'bureau_u0', ['Retour : 1600 × 500 × 600 mm']],
    ['bureau-white', 'White', [2400, 1000, 750], 'bureau_white', ['Retour : 1700 × 500 × 600 mm']],
    ['bureau-malaga', 'Malaga bois', [2400, 1000, 750], 'bureau_malaga'],
    ['bureau-malaga-verre', 'Malaga verre', [2400, 1000, 750], 'bureau_malaga_verre'],
    ['bureau-malaga-emaille', 'Malaga émaillé', [2400, 1000, 750], 'bureau_malaga emaille'],
    ['bureau-miami', 'Miami', [2400, 900, 750], 'bureau_miami'],
  ]),
  ...liste('bureaux-cadre', [
    ['bureau-square', 'Square', [1800, 1800, 750], 'bureau_square'], ['bureau-eleganza', 'Eleganza', [2200, 900, 750], 'bureau_eleganza'],
    ['bureau-pingouin', 'Pingouin', [1800, 900, 750], 'bureau_pingouin'], ['bureau-cube', 'Cube', [1800, 900, 750], 'bureau_cube', ['Existe en blanc et en noir']], ['bureau-cube-verre', 'Cube verre', [1800, 900, 750], 'bureau_cube_verre'],
  ]),
  ...liste('bureaux-operateurs', [
    ['bureau-uno', 'Uno', [1500, 750, 750], 'bureau_uno'], ['bureau-uno0', 'Uno.0', [1500, 750, 750], 'bureau_no_0', ['Retour : 900 × 450 × 750 mm']],
    ['bureau-outline', 'Outline', [1500, 750, 750], 'bureau_outline', ['Retour : 900 × 450 × 750 mm']], ['bureau-line2', 'Line 2.0', [1800, 900, 750], 'bureau_line_2_0'], ['bureau-spline', 'Spline', [2200, 900, 750], 'bureau_spline'],
  ]),
  ...liste('call-center', [
    ['bench-primavera-6', 'Primavera 6 postes', [3640, 1220, 750], 'Bench_primavera_six_postes'], ['bench-primavera-4', 'Primavera 4 postes', [2420, 1220, 750], 'Bench_primavera_quatre_posts'], ['bench-malaga', 'Malaga', [3000, 1500, 750], 'bench_malaga'],
  ]),
  ...liste('tables-reunion', [
    ['reunion-horizon', 'Horizon', [2400, 1200, 750], 'table_reunion_horizon'], ['reunion-sky', 'Sky', [4000, 1400, 750], 'table_reunion_sky'], ['reunion-u0', 'U.0', [4800, 3200, 750], 'table_reunion_u_0'],
    ['reunion-flash', 'Flash', [3600, 1200, 750], 'Table_reunion_flash'], ['reunion-cube', 'Cube', [2200, 900, 750], 'table_reunion_cube'], ['reunion-malaga', 'Malaga', [1200, 1200, 750], 'table_reunion_malaga'],
    ['reunion-biscotto', 'Biscotto', [1200, 1200, 750], 'table_reunion_biscotto'], ['reunion-quadra', 'Quadra', [1200, 1200, 750], 'table_reunion_quadra'], ['reunion-medi-art', 'Medi-art', [1800, 900, 1100], 'table_reunion_medi_art', ['Panneau mural : 1200 × 1800 × 100 mm']],
    ['reunion-uno', 'Uno', null, 'table_reunion_uno'],
  ]),
  ...liste('tables-basses', [
    ['basse-horizon', 'Sigma Horizon', [600, 600, 400], 'table_basse_sigma_horizon'], ['basse-malaga', 'Sigma Malaga', [600, 600, 400], 'table_basse_sigma_malaga'], ['appoint-deporativo', 'Deporativo', [500, 400, 600], 'table_appoint_deporativo', undefined, 'Table d’appoint'],
  ]),
  ...liste('accueil', [
    ['accueil-outline', 'Outline', [1400, 700, 1100], 'accueil_outline'], ['accueil-square', 'Square', [1800, 750, 1150], 'accueil_square'], ['accueil-prime', 'Prime', [1600, 750, 1150]], ['accueil-prime-plus', 'Prime+', [3200, 750, 1150]],
  ]),
  ...liste('rangements', [
    ['blocs-quatro-tre', 'Quatro et Tre', [450, 450, 750], 'blocs_quatro_tire', ['Quatro, 4 tiroirs : 450 × 450 × 750 mm', 'Tre, 3 tiroirs : 450 × 450 × 600 mm'], 'Caisson à tiroirs'],
    ['element-momento', 'Momento', [900, 450, 2000], 'element_momento', ['Élément haut : 900 × 450 × 2000 mm', 'Élément bas : 900 × 450 × 1200 mm']],
    ['armoire-pm2', 'PM2', [1200, 450, 1050], undefined, ['Existe en grand modèle, hauteur 1980 mm'], 'Armoire'], ['casiers-bdc', 'BDC', null, undefined, undefined, 'Casiers'], ['vestiaire-met', 'Met.2 et Met.3', null, undefined, ['Met.2 : deux cases', 'Met.3 : trois portes', 'Individuel : six cases'], 'Vestiaire métallique'],
  ]),
  ...liste('sieges-direction', ([['tekna-gm', 'Tekna GM'], ['tekna-pm', 'Tekna PM'], ['makkan', 'Makkan'], ['gucci', 'Gucci'], ['new-mirage-mesh', 'New Mirage Mesh'], ['free-pm', 'Free PM'], ['geox', 'Geox'], ['gts-gm', 'GTS GM'], ['kuala', 'Kuala'], ['leonardo', 'Leonardo'], ['rome-gm', 'Rome GM'], ['zaira', 'Zaira'], ['hogan-pm', 'Hogan PM'], ['reflex-gm', 'Reflex GM'], ['avion-gm', 'Avion GM'], ['lyda-pm-luge', 'Lyda PM sur luge'], ['rome-pm-luge', 'Rome PM sur luge']] as const).map(([i, n]): L => [i, n, null, n.toUpperCase()])),
  ...liste('sieges-cadres', (['Infotek', 'Atlanta', 'Ariel', 'Opera', 'Design', 'Nevada', 'Milano', 'Bologne', 'Sygma TR', 'Layer TR', 'Torino', 'Sky', 'Costa']).map((n): L => [n.toLowerCase().replace(' ', '-'), n, null, n.toUpperCase()])),
  ...liste('chaises-visiteurs', ([['sygma', 'Sygma'], ['iso', 'Iso'], ['square', 'Square'], ['magix', 'Magix'], ['urbain-mesh', 'Urbain Mesh'], ['flash', 'Flash'], ['moon', 'Moon'], ['bologne-luge', 'Bologne sur luge'], ['torino-luge', 'Torino sur luge'], ['layer', 'Layer'], ['smart', 'Smart']] as const).map(([i, n]): L => [i, n, null, n.toUpperCase()])),
  ...liste('sieges-atelier', ([['confort', 'Confort'], ['primo', 'Primo'], ['tulip-pompe', 'Tulip Pompe'], ['tulip-archi', 'Tulip Archi']] as const).map(([i, n]): L => [i, n, null, n.toUpperCase()])),
  ...liste('salons', ([['salon-barcelone', 'Barcelone'], ['salon-costa', 'Costa'], ['salon-plaza', 'Plaza'], ['salon-square', 'Square'], ['salon-squadra', 'Squadra'], ['salon-lombard', 'Lombard'], ['banquette-ala', 'Ala'], ['banquette-iso', 'Iso']] as const).map(([i, n]): L => [i, n, null, (i.startsWith('b') ? 'BANQUETTE ' : 'SALON ') + n.toUpperCase(), undefined, i.startsWith('b') ? 'Banquette' : undefined])),
  ...liste('accessoires', [
    ['separation-mobile', 'Séparation mobile', [1000, 460, 1400], 'separation_mobile', ['Panneau : 1000 × 1400 mm']], ['separation-fixe', 'Séparation fixe', [1000, 320, 1400], 'separation_fixe', ['Panneau : 1000 × 1400 mm']],
    ['coffre-k140', 'K140', [420, 560, 800], 'COFFRE FORT K140', undefined, 'Coffre-fort'], ['moro', 'Moro', null, 'MORO', undefined, 'Portemanteau'], ['apolloni', 'Apolloni', null, 'APOLLONI', undefined, 'Portemanteau'], ['capitani', 'Capitani', null, 'CAPITANI', undefined, 'Portemanteau'],
    ['compteuse-billets', 'Compteuse de billets', null, 'COMPTEUSE BILLET'], ['repose-pieds', 'Repose-pieds', null, 'REPOSE PIEDS'], ['corbeille', 'Corbeille', null, 'CORBEILLE'],
  ]),
];
// Les séparations n'annoncent que la largeur et la hauteur : la profondeur du pied n'est pas publiée.
for (const p of PRODUITS) if (p.id.startsWith('separation')) p.dim = undefined;
PRODUITS.push({ id: 'momento-bas', nom: 'Momento bas', rayon: 'rangements', type: 'Rangement', dim: [900, 450, 1200] });

/** Vue 3D proposée quand les dimensions sont publiées ; sinon les photos suffisent. */
export const en3d = (p: Produit) => !!p.dim;
export const parId = new Map(PRODUITS.map((p) => [p.id, p]));
export const rayon = (id: string) => RAYONS.find((r) => r.id === id)!;
export const du = (id: string) => PRODUITS.filter((p) => p.rayon === id);
export const titre = (p: Produit) => (p.nom.toLowerCase().startsWith(p.type.toLowerCase()) || p.rayon === 'accessoires' && p.type === 'Accessoire' ? p.nom : `${p.type} ${p.nom}`);
export const cotes = (p: Produit) => (p.dim ? p.dim.map((v) => v.toLocaleString('fr-FR')).join(' × ') + ' mm' : '');
