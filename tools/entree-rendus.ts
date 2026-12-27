import { Scene } from '../src/moteur/scene';
import { implanter } from '../src/plan/implanter';
import { ESPACES } from '../src/data/espaces';
import { PRODUITS } from '../src/data/catalogue';
import { DEFAUT, vueProduit } from '../src/client/vues';
Object.assign(window, { Scene, implanter, ESPACES, PRODUITS, DEFAUT, vueProduit });
