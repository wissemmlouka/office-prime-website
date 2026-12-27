# Office Prime TN

Proposition de nouveau site pour Office Prime, mobilier de bureau à La Marsa. Le visiteur dit combien de personnes travailleront sur place, le site meuble le plateau en 3D avec les modèles du catalogue, puis prépare la demande de devis.

## Lancer

Node 22 : `npm install`, puis `npm run dev`. `npm run build` produit `dist/`, à poser sur n'importe quel hébergement de fichiers.

| Commande | Effet |
| --- | --- |
| `npm run check`, `npm test` | Types, plans sans collision, dimensions des modèles, message de devis |
| `npm run rendus` | Redessine les images fixes de `public/rendus/` (demande Playwright). À relancer après un changement de modèle ou de couleurs |
| `npm run hors-ligne` | Après `npm run build` : copie dans `dist-hors-ligne/`, qui s'ouvre d'un double-clic |

## Où changer quoi

| Quoi | Où |
| --- | --- |
| Téléphone, WhatsApp, e-mail, adresse, réseaux | `src/config.ts` |
| Produits, rayons, dimensions | `src/data/catalogue.ts` |
| Photos | `public/photos/`, préparées par `tools/photos.py` (originaux non versionnés) |
| Pièces de l'accueil | `src/data/espaces.ts` |
| Formes 3D | `src/moteur/meubles.ts` |
| Règles d'implantation | `src/plan/implanter.ts` |
| Teintes proposées | `src/client/etat.ts` |

## Comment c'est fait

Pages statiques Astro, sans bibliothèque côté visiteur. Le moteur 3D est écrit en WebGL2 dans `src/moteur/` et arrive après l'affichage ; une image fixe tient sa place, et reste si la 3D n'est pas disponible. La liste et le plan restent dans le navigateur. La demande part du WhatsApp ou de la messagerie du visiteur : il n'y a pas de serveur.

## Mise en ligne

Cloudflare Pages accepte un dépôt privé : commande `npm run build`, dossier `dist`. Les en-têtes et les redirections des anciennes adresses sont dans `public/_headers` et `public/_redirects`. Le site demande aux moteurs de recherche de ne pas l'indexer tant que `PUBLIC_INDEXER=true` n'est pas défini.

Avant la mise en ligne, voir `docs/A-CONFIRMER.md`.
