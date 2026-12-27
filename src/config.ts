/** Coordonnées relevées sur officeprime.tn le 27 décembre 2026. */
export const SITE = {
  nom: 'Office Prime',
  tel: '+216 56 86 34 02',
  telBrut: '+21656863402',
  whatsapp: '21656863402',
  email: 'contact@officeprime.tn',
  adresse: ['Showroom N°2, GP9', 'Immeuble Azaeiz, Cité Essalama', '2076 La Marsa, Tunis'],
  carte: 'https://www.google.com/maps/search/?api=1&query=Office+Prime+La+Marsa+Tunisie',
  facebook: 'https://www.facebook.com/profile.php?id=61581056743083',
  instagram: 'https://www.instagram.com/office.primetn/',
  catalogue: 'https://officeprime.tn/catalogue_OP.pdf',
};
/** Le site reste hors des moteurs de recherche tant qu'Office Prime ne l'a pas validé. */
export const INDEXER = import.meta.env.PUBLIC_INDEXER === 'true';
export const lien = (p: string) => import.meta.env.BASE_URL.replace(/\/?$/, '/') + p.replace(/^\//, '');
