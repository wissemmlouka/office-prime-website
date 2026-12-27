import { Scene } from '../src/moteur/scene';
import { implanter } from '../src/plan/implanter';
import { PRODUITS as TOUS, en3d } from '../src/data/catalogue';
import { DEFAUT, vueProduit } from '../src/client/vues';
const PRODUITS = TOUS.filter(en3d);
Object.assign(window, { Scene, implanter, PRODUITS, DEFAUT, vueProduit });
