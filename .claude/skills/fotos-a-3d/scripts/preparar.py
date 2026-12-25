"""Prepara la foto recortada de un plato/producto para el visor 3D.

Entrada: imagen con transparencia (PNG o WebP con fondo quitado). Salida en <carpeta>:
  <nombre>.webp      textura opaca: el color sigue más allá de la silueta (sin filos oscuros en 3D)
  <nombre>-m.png     silueta en escala de grises, alto --alto-mascara (500)
  <nombre>-r.png     relieve opcional (--relieve [comida|luz]): claro = más alto; para platos vistos desde arriba.
                     comida: toma el color del plato en su borde exterior y levanta en domo lo que no es plato.
                     luz: lo claro sube (solo sirve si lo claro es lo alto, p. ej. crema batida sobre fondo oscuro)
  <nombre>-prev.png  vista previa sobre gris para revisar

Todas las fotos de una misma colección quedan en el mismo lienzo y con el objeto ocupando la misma
fracción del alto (--ocupa), así se ven del mismo tamaño en pantalla.

  python3 preparar.py foto.png salida/ --nombre arepa [--lienzo 1000x1400] [--ocupa 0.78]
                      [--limpiar-borde] [--relieve] [--sin-filo]
"""
import argparse, os, sys
import numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('foto'); ap.add_argument('salida'); ap.add_argument('--nombre')
ap.add_argument('--lienzo', default='1000x1400'); ap.add_argument('--ocupa', type=float, default=0.78)
ap.add_argument('--alto-mascara', type=int, default=500)
ap.add_argument('--limpiar-borde', action='store_true', help='aclara la sombra oscura/verdosa cerca del borde')
ap.add_argument('--relieve', nargs='?', const='comida', choices=['comida', 'luz'], help='mapa de relieve para platos vistos desde arriba: comida (por defecto: lo que no es plato sube en domo) o luz (lo claro sube)')
ap.add_argument('--sin-filo', action='store_true', help='no reemplaza el filo exterior (útil si el borde es nítido y limpio)')
a = ap.parse_args()

im = Image.open(a.foto).convert('RGBA')
al = np.array(im)[..., 3]
if al.min() > 250:
    sys.exit('La foto no tiene transparencia: quita el fondo primero (con cualquier herramienta de recorte, '
             'p. ej. "quitar fondo" de Canva) y vuelve a correr.')
W, H = map(int, a.lienzo.lower().split('x'))
nombre = a.nombre or os.path.splitext(os.path.basename(a.foto))[0]
os.makedirs(a.salida, exist_ok=True)

# 1. Recorta al objeto y lo centra en el lienzo con el mismo alto relativo para toda la colección
bb = Image.fromarray(al).point(lambda v: 255 if v > 24 else 0).getbbox()
obj = im.crop(bb)
k = min(a.ocupa * H / obj.height, 0.92 * W / obj.width)
obj = obj.resize((max(1, round(obj.width * k)), max(1, round(obj.height * k))), Image.LANCZOS)
can = Image.new('RGBA', (W, H), (0, 0, 0, 0)); can.paste(obj, ((W - obj.width) // 2, (H - obj.height) // 2))
rgba = np.array(can).astype(np.float32); rgb, A = rgba[..., :3], rgba[..., 3] / 255

try:
    import cv2
    def blur(x, s): return cv2.GaussianBlur(x.astype(np.float32), (0, 0), s)
except ImportError:  # sin OpenCV: tres pasadas de caja ≈ gaussiano
    def _box(x, r, ax):
        c = np.cumsum(np.pad(x, [(r + 1, r) if i == ax else (0, 0) for i in range(2)], mode='edge'), axis=ax)
        n = x.shape[ax]; hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax); lo = np.take(c, np.arange(0, n), axis=ax)
        return (hi - lo) / (2 * r + 1)
    def blur(x, s):
        r = max(1, int(round(s * 0.9))); y = x.astype(np.float32)
        for _ in range(3): y = _box(_box(y, r, 0), r, 1)
        return y
def bleed(rgb, m):
    """Rellena lo transparente con el color de los píxeles opacos vecinos (difusión por escalas)."""
    out = rgb.copy(); done = m > 0.5; s = 1.5
    while not done.all() and s < 800:
        B = blur(m, s); ok = (B > 1e-4) & ~done
        for c in range(3):
            Ac = blur(rgb[..., c] * m, s); out[..., c][ok] = Ac[ok] / B[ok]
        done |= ok; s *= 2
    return out
def dist_in(mask, maxd=80):
    """Distancia aproximada al borde (px) por erosiones sucesivas."""
    d = np.zeros(mask.shape, np.float32); cur = Image.fromarray((mask * 255).astype('uint8'))
    for i in range(1, maxd + 1, 2):
        cur = cur.filter(ImageFilter.MinFilter(3)); d[(np.array(cur) > 127)] = i
    return d

solid = (A > 0.85).astype(np.float32)
# 2. Filo: los primeros px del borde suelen traer un halo oscuro del recorte → color de un poco más adentro
if not a.sin_filo:
    inner = (dist_in(A > 0.5, 14) >= 12).astype(np.float32)
    fill = bleed(rgb, inner); d = dist_in(A > 0.5, 16)
    w = np.clip((14 - d) / 8, 0, 1)[..., None] * (A > 0.5)[..., None]
    rgb = rgb * (1 - w) + fill * w
# 3. Sombra del borde (opcional): píxeles más oscuros que el interior y sin color propio fuerte
if a.limpiar_borde:
    m = (A > 0.5); d = dist_in(m, 120)
    ref = np.median(rgb[d > 100], 0) if (d > 100).any() else np.median(rgb[m], 0)
    L = rgb.mean(2); Lr = ref.mean(); sat = rgb.max(2) - rgb.min(2)
    sombra = np.clip((Lr - L) / 40, 0, 1) * (sat < 60) * m * np.clip((100 - d) / 60, 0, 1)
    k = blur(sombra, 2)[..., None]
    rgb = rgb * (1 - k) + (ref * np.clip(L / max(Lr, 1), 0.9, 1.05)[..., None]) * k
# 4. Textura opaca con relleno exterior
tex = bleed(rgb, solid); tex[solid > 0.5] = rgb[solid > 0.5]
Image.fromarray(tex.clip(0, 255).astype('uint8')).save(os.path.join(a.salida, f'{nombre}.webp'), quality=90, method=6)
# 5. Silueta
mh = a.alto_mascara; mw = round(W * mh / H)
Image.fromarray((A * 255).astype('uint8')).resize((mw, mh), Image.LANCZOS).save(os.path.join(a.salida, f'{nombre}-m.png'), optimize=True)
# 6. Relieve (platos desde arriba): luz suavizada, normalizada dentro de la silueta, cae a 0 en el borde
if a.relieve:
    m = A > 0.5
    if a.relieve == 'luz':
        L = blur(tex.mean(2), 6); lo, hi = np.percentile(L[m], 5), np.percentile(L[m], 95)
        r = np.clip((L - lo) / max(hi - lo, 1), 0, 1) * m
    else:
        d = dist_in(m, 400); dm = d[m].max()
        ring = m & (d < dm * 0.12) & (d > 4)                      # borde exterior: casi siempre es plato
        plato = np.median(tex[ring], 0)
        dif = np.sqrt(((blur(tex[..., 0], 2) - plato[0]) ** 2 + (blur(tex[..., 1], 2) - plato[1]) ** 2 + (blur(tex[..., 2], 2) - plato[2]) ** 2))
        comida = (dif > 38) & m
        comida = np.array(Image.fromarray((comida * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7))) > 127
        dc = dist_in(comida, 120)                                  # domo: sube desde el borde de cada alimento
        r = np.sqrt(np.clip(dc / 60, 0, 1)) * comida
        r = np.clip(blur(r.astype(np.float32), 3), 0, 1) * m
        print('relieve comida · color del plato', plato.astype(int), '· comida', round(100 * comida.sum() / m.sum()), '% del plato')
    Image.fromarray((r * 255).astype('uint8')).resize((mw, mh), Image.LANCZOS).save(os.path.join(a.salida, f'{nombre}-r.png'))
# 7. Vista previa
bg = Image.new('RGBA', (W, H), (70, 70, 80, 255)); bg.alpha_composite(Image.fromarray(np.dstack([tex, A * 255]).clip(0, 255).astype('uint8')))
bg.convert('RGB').resize((W // 3, H // 3)).save(os.path.join(a.salida, f'{nombre}-prev.png'))
print('listo:', os.path.join(a.salida, nombre), f'· objeto {obj.width}x{obj.height} en lienzo {W}x{H}')
