/** Adresse d'une page du site. La version hors ligne ajoute « index.html », car aucun serveur ne le fait. */
export const page = (el: HTMLElement, chemin: string) => { const [p, q = ''] = chemin.split('#'); return el.dataset.base! + p + (el.dataset.page ?? '') + (q && `#${q}`); };
