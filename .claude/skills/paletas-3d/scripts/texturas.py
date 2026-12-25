"""Retoques de las texturas 3D (assets/img/helados/3d/<slug>.webp). Cada orden guarda sobre el mismo archivo:
haz copia antes (o confía en git) y revisa el resultado con una vista 3D girada.

  python3 texturas.py palito   <textura.webp> <silueta-m.png> <zona.png> <#color> [--luz <foto_original.webp>]
      Pinta el palito (todo lo del lado del palito según zona_tapa.js) con el color del plástico,
      conservando luces, sombras y relieves (logos). --luz: toma la luz de una versión anterior
      de la textura, útil si la actual ya fue retocada encima.
  python3 texturas.py entibiar <textura.webp> [--fuerza 0.028]
      Crema neutra o verdosa (verde >= rojo) que en los costados oscuros se ve oliva → vainilla cálida.
      No toca rojos (fruta, mermelada).
  python3 texturas.py borde    <textura.webp> <silueta-m.png> <#crema> [--ancho 31] [--zona zona.png]
      Franja gris/verdosa del borde de plástico del vaso (que el 3D estira sobre los costados) → crema.
      Pasa SIEMPRE --zona para no pintar el palito, que suele estar en ese borde.
  python3 texturas.py rellenar <textura.webp> <fila_ini> <fila_fin> [--criterio verde|amarillo]
      Quita restos de la tapa de la foto que quedan sobre el helado (filas en px de la textura):
      por columna, copia reflejado lo que hay justo encima del resto.
"""
import sys, argparse
import numpy as np
from PIL import Image, ImageFilter

def load(p): return np.array(Image.open(p).convert('RGB')).astype(float)
def save(a, p): Image.fromarray(a.clip(0, 255).astype('uint8')).save(p, quality=90, method=6)
def lum(t): return 0.3 * t[..., 0] + 0.59 * t[..., 1] + 0.11 * t[..., 2]
def hexrgb(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
def resize_mask(p, size, blur=0):
    im = Image.open(p).convert('L').resize(size, Image.BILINEAR)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return np.array(im).astype(float) / 255

def palito(a):
    t = load(a.textura); H, W, _ = t.shape
    luz = load(a.luz) if a.luz else t
    z = resize_mask(a.zona, (W, H), 2)
    m = resize_mask(a.silueta, (W, H)) >= 0.5
    L = lum(luz); stick = m & (z > 0.9)
    Lm = np.median(L[stick])
    new = hexrgb(a.color) * np.clip(L / Lm, 0.72, 1.08)[..., None]
    save(t * (1 - z[..., None]) + new * z[..., None], a.textura)
    print('palito', int(stick.sum()), 'px · luz media', round(float(Lm)))

def entibiar(a):
    t = load(a.textura); r, g = t[..., 0], t[..., 1]
    k = np.clip(1 - (r - g) / 50, 0, 1) * np.clip((g - r + 12) / 12, 0, 1)
    t[..., 0] = r * (1 + a.fuerza * k); t[..., 1] = g * (1 - 0.006 * k)
    save(t, a.textura); print('entibiado')

def borde(a):
    t = load(a.textura); H, W, _ = t.shape
    sil = Image.open(a.silueta).convert('L').point(lambda v: 255 if v >= 128 else 0)
    inner = np.array(sil.filter(ImageFilter.MinFilter(a.ancho)).resize((W, H))) >= 128
    z = resize_mask(a.zona, (W, H), 2) if a.zona else np.zeros((H, W))
    sat = t.max(2) - t.min(2); r, g = t[..., 0], t[..., 1]
    band = (~inner) & (sat < 75) & ((r - g) < 25) & (z < 0.5)
    soft = np.array(Image.fromarray((band * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(6))).astype(float) / 255
    k = (np.maximum(band * 1.0, soft * ((r - g) < 25)) * (1 - z))[..., None]
    c = hexrgb(a.crema); Lc = lum(c[None, None, :])[0, 0]
    save(t * (1 - k) + (c * np.clip(lum(t) / Lc, 0.95, 1.08)[..., None]) * k, a.textura)
    print('borde', int(band.sum()), 'px')

def rellenar(a):
    t = load(a.textura); H, W, _ = t.shape; r, g, b = t[..., 0], t[..., 1], t[..., 2]
    sel = ((g > 0.72 * r) & (g > b + 35)) if a.criterio == 'verde' else ((r > 140) & (g > 130) & (b < 0.55 * g))
    out = t.copy(); y0, y1 = a.fila_ini, a.fila_fin
    for x in range(W):
        col = sel[y0:y1, x]
        if col.sum() < 3: continue
        top = y0 + int(np.argmax(col)) - 4
        for y in range(top, y1): out[y, x] = t[max(0, top - (y - top) - 1), x]
    save(out, a.textura); print('rellenado')

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sp = ap.add_subparsers(dest='orden', required=True)
p = sp.add_parser('palito'); p.add_argument('textura'); p.add_argument('silueta'); p.add_argument('zona'); p.add_argument('color'); p.add_argument('--luz'); p.set_defaults(f=palito)
p = sp.add_parser('entibiar'); p.add_argument('textura'); p.add_argument('--fuerza', type=float, default=0.028); p.set_defaults(f=entibiar)
p = sp.add_parser('borde'); p.add_argument('textura'); p.add_argument('silueta'); p.add_argument('crema'); p.add_argument('--ancho', type=int, default=31); p.add_argument('--zona'); p.set_defaults(f=borde)
p = sp.add_parser('rellenar'); p.add_argument('textura'); p.add_argument('fila_ini', type=int); p.add_argument('fila_fin', type=int); p.add_argument('--criterio', default='verde'); p.set_defaults(f=rellenar)
a = ap.parse_args(); a.f(a)
