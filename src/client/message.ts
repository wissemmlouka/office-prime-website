export interface Contact { nom: string; entreprise: string; telephone: string; ville: string; message: string; }
/** Texte du devis, tel qu'Office Prime le reçoit sur WhatsApp ou par e-mail. */
export function message(lignes: [string, number][], c: Contact, plan?: string): string {
  const t = ['Bonjour Office Prime,', '', lignes.length ? 'Je souhaite un devis pour :' : 'Je souhaite un devis.', ...lignes.map(([n, q]) => `- ${q} × ${n}`)];
  if (plan) t.push('', `Mon plan : ${plan}`);
  if (c.message.trim()) t.push('', c.message.trim());
  t.push('', [c.nom, c.entreprise].map((s) => s.trim()).filter(Boolean).join(', '));
  const suite = [c.telephone, c.ville].map((s) => s.trim()).filter(Boolean).join(', '); if (suite) t.push(suite);
  return t.join('\n').trim();
}
