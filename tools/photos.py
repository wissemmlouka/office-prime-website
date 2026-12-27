"""Prépare les photos du catalogue Office Prime : deux tailles en WebP, sans retouche de couleur.
Usage : python3 tools/photos.py <dossier des originaux> <galeries.json>"""
import json, sys, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops, ImageOps
src, gal = pathlib.Path(sys.argv[1]), json.load(open(sys.argv[2]))
out = pathlib.Path('public/photos'); out.mkdir(parents=True, exist_ok=True)

def faire(a):
    id_, i, f = a
    im = ImageOps.exif_transpose(Image.open(src / f)).convert('RGB'); w, h = im.size
    coins = [im.getpixel(p) for p in ((3, 3), (w - 4, 3), (3, h - 4))]
    blanc = min(min(c) for c in coins) > 243
    if blanc:  # photo détourée par le fournisseur : on recadre autour du produit, avec une marge régulière
        g = ImageChops.difference(im, Image.new('RGB', im.size, (255, 255, 255))).convert('L').point(lambda v: 255 if v > 14 else 0)
        x0, y0, x1, y1 = g.getbbox() or (0, 0, w, h); bw, bh = x1 - x0, y1 - y0
        H = round(max(bh / .84, bw / .84 * .75)); W = round(H * 4 / 3)
        n = Image.new('RGB', (W, H), (255, 255, 255)); n.paste(im.crop((x0, y0, x1, y1)), ((W - bw) // 2, (H - bh) // 2)); im = n
    for suf, t, q in (('', 1600, 78), ('-s', 560, 74)):
        r = im.copy(); r.thumbnail((t, t), Image.LANCZOS); r.save(out / f'{id_}-{i}{suf}.webp', quality=q, method=5)
        if not suf: taille = r.size
    return id_, i, [*taille, int(blanc)]

with ThreadPoolExecutor(4) as ex:
    res = list(ex.map(faire, [(k, i, f) for k, v in gal.items() for i, f in enumerate(v)]))
d = {}
for k, i, t in sorted(res): d.setdefault(k, []).append(t)
json.dump(d, open('src/data/photos.json', 'w'), separators=(',', ':'))
print(len(res), 'photos,', sum(f.stat().st_size for f in out.iterdir()) // 1024, 'Ko')
