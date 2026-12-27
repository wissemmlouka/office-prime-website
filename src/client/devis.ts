import { page } from './adresse';
import { ecrire, ecrirePlan, lire, lirePlan, surChangement } from './liste';
import { message } from './message';
import { depuisAdresse } from './etat';
const r = document.querySelector<HTMLElement>('[data-liste]')!, base = r.dataset.base!;
const noms: Record<string, string[]> = JSON.parse(document.getElementById('noms')!.textContent!);
const ul = r.querySelector('ul')!, vide = r.querySelector<HTMLElement>('.vide')!, form = r.querySelector('form')!, blocPlan = r.querySelector<HTMLElement>('.monplan')!;
const nomDe = (id: string) => `${noms[id][1]} ${noms[id][0]}`;
const lignes = () => Object.entries(lire()).filter(([id]) => noms[id]);
function dessiner() {
  const l = lignes(); vide.hidden = l.length > 0; r.querySelector<HTMLElement>('.vider')!.hidden = !l.length;
  ul.replaceChildren(...l.map(([id, n]) => {
    const li = document.createElement('li'); const nom = nomDe(id);
    li.innerHTML = `<a href="${page(r, `produits/${id}/`)}"><img class="${noms[id][3]}" src="${base}photos/${id}-0-s.webp" alt="" width="400" height="300"></a><div><a class="n"></a><span class="t"></span></div><div class="pas"><button type="button" data-d="-1">−</button><output></output><button type="button" data-d="1">+</button></div><button type="button" class="oter">Retirer</button>`;
    const a = li.querySelector<HTMLAnchorElement>('.n')!; a.href = page(r, `produits/${id}/`); a.textContent = nom; li.querySelector('.t')!.textContent = noms[id][2]; li.querySelector('output')!.textContent = String(n);
    li.querySelectorAll<HTMLButtonElement>('[data-d]').forEach((b) => { b.setAttribute('aria-label', `${b.dataset.d === '1' ? 'Ajouter' : 'Enlever'} un ${nom}`); b.addEventListener('click', () => { const x = lire(); x[id] = Math.min(999, n + Number(b.dataset.d)); if (x[id] < 1) delete x[id]; ecrire(x); ul.querySelector<HTMLElement>(`[data-id="${id}"] [data-d="${b.dataset.d}"]`)?.focus(); }); });
    li.dataset.id = id; li.querySelector('.oter')!.setAttribute('aria-label', `Retirer ${nom}`); li.querySelector('.oter')!.addEventListener('click', () => { const x = lire(); delete x[id]; ecrire(x); });
    return li;
  }));
  const p = lirePlan(); blocPlan.hidden = !p || !l.length;
  if (p) { blocPlan.querySelector('span')!.textContent = `Plan pour ${depuisAdresse(p).personnes} personnes`; blocPlan.querySelector('a')!.href = page(r, `planifier/#${p}`); }
}
dessiner(); surChangement(dessiner);
r.querySelector('.vider')!.addEventListener('click', () => { ecrirePlan(''); ecrire({}); });
form.addEventListener('submit', (e) => {
  e.preventDefault(); const f = new FormData(form), v = (k: string) => String(f.get(k) ?? '');
  const p = lirePlan(), l = lignes(), t = message(l.map(([id, n]) => [nomDe(id), n]), { nom: v('nom'), entreprise: v('entreprise'), telephone: v('telephone'), ville: v('ville'), message: v('message') }, p && l.length && location.protocol !== 'file:' ? new URL(page(r, `planifier/#${p}`), location.href).href : undefined);
  const mail = (e as SubmitEvent).submitter?.getAttribute('value') === 'mail';
  const url = mail ? `mailto:${r.dataset.mail}?subject=${encodeURIComponent('Demande de devis')}&body=${encodeURIComponent(t)}` : `https://wa.me/${r.dataset.wa}?text=${encodeURIComponent(t)}`;
  if (mail) location.href = url; else window.open(url, '_blank', 'noopener');
  const s = r.querySelector<HTMLElement>('.suite')!; s.hidden = false; s.querySelector('b')!.textContent = mail ? 'Votre messagerie s’ouvre avec la demande.' : 'WhatsApp s’ouvre avec la demande.'; s.querySelector('textarea')!.value = t;
});
