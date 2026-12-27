import json from './photos.json';
/** Photos du catalogue Office Prime, préparées par tools/photos.py : largeur, hauteur, fond blanc. */
const P = json as unknown as Record<string, [number, number, 0 | 1][]>;
export const photos = (id: string) => (P[id] ?? []).map(([l, h, b], i) => ({ s: `photos/${id}-${i}-s.webp`, g: `photos/${id}-${i}.webp`, l, h, blanc: !!b }));
export const vignette = (id: string) => photos(id)[0];
