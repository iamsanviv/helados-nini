# Uso: desde la carpeta de trabajo de warp.py, `python3 clean.py [slug ...]` → clean_<slug>.png y clean_sheet.jpg.
# Limpia la sombra oscura/verdosa que traen las fotos cerca del borde (la que se ve en las paredes
# al girar el helado), sin tocar la textura fina, el palito, la pestaña blanca ni la fruta.
import numpy as np, cv2, json, sys
import os
DATOS = os.environ.get('DATOS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'datos-nini'))
from warp import bleed
from PIL import Image
def nb(img, m, s):
    A = cv2.GaussianBlur(img * m[..., None], (0, 0), s); B = cv2.GaussianBlur(m, (0, 0), s)
    return A, B
def ref_color(lab, m, f=4):
    h, w = m.shape; sl = cv2.resize(lab, (w // f, h // f), interpolation=cv2.INTER_AREA)
    sm = cv2.resize(m, (w // f, h // f), interpolation=cv2.INTER_AREA)
    A1, B1 = nb(sl, sm, 50 / f); A2, B2 = nb(sl, sm, 260 / f)
    r = (A1 + 0.03 * A2) / np.maximum(B1 + 0.03 * B2, 1e-6)[..., None]
    return cv2.resize(r, (w, h), interpolation=cv2.INTER_CUBIC)
def clean(rgba, slug='', D=170):
    if slug == 'fresas-con-crema': D = 210
    rgb = rgba[..., :3].astype(np.float32) / 255; a = rgba[..., 3] > 128
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2Lab); m = a.astype(np.float32)
    dist = cv2.distanceTransform(a.astype(np.uint8), cv2.DIST_L2, 5)
    if slug == 'fresas-con-crema':   # foto original (no normalizada): el palito se quita por forma
        body = cv2.morphologyEx(a.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (151, 151)))
        body = cv2.erode(body, np.ones((25, 25), np.uint8)).astype(np.float32)
    else:                            # lienzo normalizado: el palito está fuera de la franja del empaque
        y = np.arange(a.shape[0], dtype=np.float32)[:, None]
        sm = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
        body = (1 - sm((y - 1120) / 25)) if slug in ('salpicon',) else sm((y - 505) / 25)
        body = np.broadcast_to(body, a.shape).astype(np.float32)
    body = cv2.GaussianBlur(body, (0, 0), 4) * m
    L, ca, cb = lab[..., 0], lab[..., 1], lab[..., 2]; chroma = np.hypot(ca, cb)
    inner = (dist > D) & (body > 0.5) & ~((L > 88) & (chroma < 14))
    redpx = ca > 4
    red_flavor = redpx[inner].mean() > 0.5          # chicle, salpicón: el helado mismo es rojo/rosado
    if not red_flavor: inner &= ~redpx
    ref = ref_color(lab, inner.astype(np.float32))
    if not red_flavor:   # color de la crema: uno solo para todo el helado (no arrastra el rosado de la fruta)
        med = np.median(lab[inner], 0); ref[..., 1] = med[1]; ref[..., 2] = med[2]
    # Píxel "tipo sombra": algo más oscuro que la crema y sin color propio fuerte. Los trozos, semillas,
    # galleta, café o mora son mucho más oscuros o de otro color: esos no se tocan.
    dLpx = ref[..., 0] - L
    lim = 58 if slug == 'fresas-con-crema' else 24 if slug in ('casata-de-maracuya', 'nevado-de-cafe', 'cookies-and-cream', 'maracumango') else 40
    sh = 1 - np.clip((dLpx - lim) / 10, 0, 1)
    ag = 9 if slug == 'fresas-con-crema' else 2
    if not red_flavor: sh *= 1 - np.clip((ca - ag) / 6, 0, 1)
    hd = 40 if slug == 'fresas-con-crema' else 22   # en fresas el borde gris es plástico translúcido
    sh *= 1 - np.clip((np.hypot(ca - ref[..., 1], cb - ref[..., 2]) - hd) / 8, 0, 1)
    sh = cv2.GaussianBlur(sh.astype(np.float32), (0, 0), 1.5)
    A, B = nb(lab, m * sh, 8); low = A / np.maximum(B, 1e-6)[..., None]   # color de baja frecuencia de la sombra
    white = np.clip((low[..., 0] - 86) / 5, 0, 1) * np.clip((16 - np.hypot(low[..., 1], low[..., 2])) / 6, 0, 1)
    keep = (1 - white) * sh
    w = np.clip((D - dist) / (D * 0.45), 0, 1); w = w * w * (3 - 2 * w)
    k = (w * body * keep)[..., None]
    corr = np.stack([np.clip(ref[..., 0] - low[..., 0], 0, 60 if slug == 'fresas-con-crema' else 45),
                     np.clip(ref[..., 1] - low[..., 1], -12, 12),
                     np.clip(ref[..., 2] - low[..., 2], -20, 20)], -1)
    out = lab + k * corr
    rgb2 = np.clip(cv2.cvtColor(out.astype(np.float32), cv2.COLOR_Lab2RGB), 0, 1)
    res = rgba.copy(); res[..., :3] = (rgb2 * 255 + 0.5).astype(np.uint8)
    return defringe(res)
def defringe(res, E=12):
    # el filo exterior (unos px) trae una línea oscura de la foto: se rellena con el color de un poco más adentro
    a = res[..., 3] > 128
    dist = cv2.distanceTransform(a.astype(np.uint8), cv2.DIST_L2, 5)
    inner = dist > E
    fill = bleed(res[..., :3], inner).astype(np.float32)
    w = np.clip((E + 2 - dist) / 8, 0, 1)[..., None]
    out = res.copy(); out[..., :3] = (res[..., :3] * (1 - w) + fill * w + 0.5).astype(np.uint8)
    return out
SKIP = {'veteado-de-mora'}   # sus bordes no tienen sombra y la mora llega al borde
if __name__ == '__main__':
    slugs = sys.argv[1:] or list(json.load(open(os.path.join(DATOS, 'corners.json'))).keys())
    tiles = []
    for s in slugs:
        im = np.array(Image.open(f'out_{s}.png')); c = defringe(im) if s in SKIP else clean(im, s)
        Image.fromarray(c).save(f'clean_{s}.png')
        for x in (im, c):
            bg = Image.new('RGBA', (1000, 1400), (30, 30, 45, 255)); bg.alpha_composite(Image.fromarray(x))
            tiles.append(bg.convert('RGB').crop((0, 200, 1000, 1300)).resize((280, 308)))
        print(s, flush=True)
    cols = 6; n = len(tiles)
    sheet = Image.new('RGB', (280 * cols, 308 * ((n + cols - 1) // cols)), 'gray')
    for i, t in enumerate(tiles): sheet.paste(t, ((i % cols) * 280, (i // cols) * 308))
    sheet.save('clean_sheet.jpg', quality=88)
