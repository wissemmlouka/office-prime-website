import { expect, it } from 'vitest';
import { message } from '../src/client/message';
import { depuisAdresse, versAdresse } from '../src/client/etat';
it('compose la demande de devis', () => {
  const t = message([['Siège cadre Infotek', 18]], { nom: 'Sami', entreprise: 'ACME', telephone: '', ville: 'Sfax', message: ' ' }, 'https://x/#p=18');
  expect(t).toBe('Bonjour Office Prime,\n\nJe souhaite un devis pour :\n- 18 × Siège cadre Infotek\n\nMon plan : https://x/#p=18\n\nSami, ACME\nSfax');
});
it('relit une adresse de plan, même abîmée', () => {
  const e = depuisAdresse('#p=32&d=1&z=101&s=240&b=2&t=3'); expect(depuisAdresse(versAdresse(e))).toEqual(e); expect(e).toMatchObject({ personnes: 32, reunion: true, accueil: false, surface: 240 });
  expect(depuisAdresse('#p=9999&d=-4&z=abc&t=99')).toMatchObject({ personnes: 60, directions: 0, reunion: true, tissu: 4 });
});
