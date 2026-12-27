const champ = document.querySelector<HTMLInputElement>('[name=q]')!, cartes = [...document.querySelectorAll<HTMLElement>('[data-mots]')], groupes = [...document.querySelectorAll<HTMLElement>('[data-groupe]')];
const net = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/’/g, "'");
const mots = cartes.map((c) => net(c.dataset.mots!)), rien = document.querySelector<HTMLElement>('.rien')!, total = document.querySelector<HTMLElement>('[data-total]')!;
function filtrer() {
  // « bureaux » trouve « bureau » : on ignore la marque du pluriel.
  const q = net(champ.value).split(/\s+/).filter(Boolean).map((m) => (m.length > 3 ? m.replace(/[sx]$/, '') : m)); let n = 0;
  cartes.forEach((c, i) => { const ok = q.every((m) => mots[i].includes(m)); c.hidden = !ok; if (ok) n++; });
  groupes.forEach((g) => { g.hidden = !g.querySelector('[data-mots]:not([hidden])'); });
  rien.hidden = n > 0; total.textContent = q.length ? `${n} résultat${n > 1 ? 's' : ''}` : `${cartes.length} modèles`;
}
champ.addEventListener('input', filtrer); champ.form!.addEventListener('submit', (e) => e.preventDefault()); if (champ.value) filtrer();
const liens = [...document.querySelectorAll<HTMLAnchorElement>('.rayons a')];
const o = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) liens.forEach((a) => { const on = a.hash === `#${e.target.id}`; a.toggleAttribute('aria-current', on); if (on && a.parentElement!.scrollWidth > a.parentElement!.clientWidth) a.parentElement!.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' }); }); }, { rootMargin: '-25% 0px -65%' });
groupes.forEach((g) => o.observe(g));
