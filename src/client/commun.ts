import { compte, surChangement } from './liste';
const b = document.querySelector<HTMLElement>('[data-compte]')!;
const maj = () => { const n = compte(); b.textContent = String(n); b.hidden = !n; };
maj(); surChangement(maj);
const burger = document.querySelector<HTMLButtonElement>('.burger')!, menu = document.getElementById('menu')!;
const ouvrir = (o: boolean) => { burger.setAttribute('aria-expanded', String(o)); menu.classList.toggle('ouvert', o); };
burger.addEventListener('click', () => ouvrir(burger.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') ouvrir(false); });
// Rangées qui défilent : les flèches n'apparaissent que s'il reste quelque chose à voir.
document.querySelectorAll<HTMLElement>('[data-rangee]').forEach((r) => {
  const piste = r.querySelector<HTMLElement>('.piste')!, [g, d] = r.querySelectorAll<HTMLButtonElement>('.fleche');
  const etat = () => { const m = piste.scrollWidth - piste.clientWidth; g.disabled = piste.scrollLeft < 4; d.disabled = piste.scrollLeft > m - 4; g.parentElement!.hidden = m < 8; };
  const aller = (s: number) => piste.scrollBy({ left: s * piste.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  g.addEventListener('click', () => aller(-1)); d.addEventListener('click', () => aller(1));
  piste.addEventListener('scroll', etat, { passive: true }); new ResizeObserver(etat).observe(piste); new MutationObserver(etat).observe(piste, { childList: true }); etat();
});
