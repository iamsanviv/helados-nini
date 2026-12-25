"""Plato o recipiente REDONDO fotografiado en ángulo (3/4) → cilindro 3D con su tapa y su costado.

La superficie de arriba de un plato redondo se ve como una elipse: su forma da el ángulo de la cámara
(sen θ = b/a). Con eso se "endereza" la cara de arriba (como vista desde arriba) y se desenrolla el costado
visible; la mitad de atrás, que no se ve, se completa reflejando la de adelante.

Uso:
  1) Ajustar la elipse (centro cx,cy y semiejes a,b en px) y el alto visible del costado (px, en el frente):
     python3 redondo.py foto.jpg salida/ --elipse 800,1160,792,340 --costado 224 --solo-revisar
     → salida/revisar.png con la elipse y el fondo del costado dibujados. Ajusta hasta que calcen.
  2) Generar:  python3 redondo.py foto.jpg salida/ --elipse ... --costado ... [--nombre pastel]
     → <nombre>-tapa.webp (vista desde arriba, para la tapa del cilindro de Three.js),
       <nombre>-lado.webp (costado desenrollado, columna 0 = frente), <nombre>.json (alto relativo, ángulo).
  Visor: visor.html?modo=cilindro&tapa=<nombre>-tapa.webp&lado=<nombre>-lado.webp&alto=<alto>
         [&relieve=<nombre>-relieve.png&domo=0.03&mango=-130&plato=filete]   (--relieve genera el mapa)

Supone perspectiva suave (foto tomada a cierta distancia). Lo que sobresale encima (tomates, hojas) queda
pintado sobre la tapa. El ajuste de la elipse se hace a ojo con revisar.png (o midiendo en la foto).
"""
import argparse, json, math, os
import numpy as np
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('foto'); ap.add_argument('salida')
ap.add_argument('--elipse', required=True, help='cx,cy,a,b en px de la foto')
ap.add_argument('--costado', type=float, required=True, help='alto visible del costado en el frente (px)')
ap.add_argument('--nombre', default='plato'); ap.add_argument('--tam', type=int, default=1024)
ap.add_argument('--solo-revisar', action='store_true')
ap.add_argument('--visible', type=float, default=66, help='grados del frente del costado que se usan para todo el contorno (66)')
ap.add_argument('--relieve', action='store_true', help='mapa de relieve de lo que va encima (tomates, hojas, salsas) para que sobresalga')
a = ap.parse_args()
cx, cy, ea, eb = map(float, a.elipse.split(','))
os.makedirs(a.salida, exist_ok=True)
im = Image.open(a.foto).convert('RGB'); F = np.asarray(im).astype(np.float32); H, W, _ = F.shape
theta = math.asin(min(0.99, eb / ea)); h_px = a.costado

if a.solo_revisar:
    r = im.copy(); d = ImageDraw.Draw(r)
    pts = [(cx + ea * math.sin(t), cy + eb * math.cos(t)) for t in np.linspace(0, 2 * math.pi, 240)]
    d.line(pts + [pts[0]], fill=(0, 255, 255), width=4)
    fr = [(cx + ea * math.sin(t), cy + eb * math.cos(t) + h_px) for t in np.linspace(-math.pi / 2, math.pi / 2, 120)]
    d.line(fr, fill=(255, 0, 255), width=4)
    d.line([(cx - 12, cy), (cx + 12, cy)], fill=(255, 255, 0), width=3); d.line([(cx, cy - 12), (cx, cy + 12)], fill=(255, 255, 0), width=3)
    r.thumbnail((1200, 1200)); r.save(os.path.join(a.salida, 'revisar.png'))
    print(f'ángulo de cámara ≈ {math.degrees(theta):.1f}° · revisa {os.path.join(a.salida, "revisar.png")}'); raise SystemExit

def bilinear(px, py):
    px = np.clip(px, 0, W - 1.001); py = np.clip(py, 0, H - 1.001)
    x0 = px.astype(int); y0 = py.astype(int); tx = (px - x0)[..., None]; ty = (py - y0)[..., None]
    return (F[y0, x0] * (1 - tx) * (1 - ty) + F[y0, x0 + 1] * tx * (1 - ty) + F[y0 + 1, x0] * (1 - tx) * ty + F[y0 + 1, x0 + 1] * tx * ty)

N = a.tam
# Tapa, con el mapeo UV de la tapa de CylinderGeometry: uv.x = ½ + ½·z/r, uv.y = ½ + ½·x/r (imagen con flipY)
j, i = np.mgrid[0:N, 0:N].astype(np.float32)
Z = 2 * (i + 0.5) / N - 1; X = 1 - 2 * (j + 0.5) / N
rr = np.sqrt(X ** 2 + Z ** 2); k = np.minimum(1, 0.995 / np.maximum(rr, 1e-6))   # fuera del círculo: color del borde
tapa = bilinear(cx + ea * X * k, cy + eb * Z * k)
Image.fromarray(tapa.clip(0, 255).astype('uint8')).save(os.path.join(a.salida, f'{a.nombre}-tapa.webp'), quality=90)
# Costado: columna u → ángulo φ = 2πu (0 = frente, crece hacia la derecha); fila 0 = borde de arriba
SW = 2048; SH = max(64, int(round(SW * (h_px / math.cos(theta)) / (2 * math.pi * ea) * math.pi)))  # proporción real del costado
SH = int(min(1024, SH * 2))
u = (np.arange(SW, dtype=np.float32) + 0.5) / SW; phi = 2 * math.pi * u
phi = np.where(np.cos(phi) < 0, math.pi - phi, phi)        # mitad de atrás: reflejo de la de adelante
phi = np.arctan2(np.sin(phi), np.cos(phi)) * (a.visible / 90)   # cerca de ±90° el costado se ve de canto: se usa solo el frente bien visible
v = (np.arange(SH, dtype=np.float32) + 0.5) / SH
PX = cx + ea * np.sin(phi)[None, :] + 0 * v[:, None]
PY = cy + eb * np.cos(phi)[None, :] + v[:, None] * h_px
lado = bilinear(PX, PY)
Image.fromarray(lado.clip(0, 255).astype('uint8')).save(os.path.join(a.salida, f'{a.nombre}-lado.webp'), quality=90)
if a.relieve:
    # Lo que va encima, detectado por color sobre la tapa enderezada. Cada tipo sube distinto:
    # rojos/naranjas (tomate, pimentón) en domo alto; verdes (hojas) poco; oscuros (salsas, balsámico) casi nada.
    from PIL import ImageFilter
    T = tapa; Rr, Gg, Bb = T[..., 0], T[..., 1], T[..., 2]; L = T.mean(2)
    disco = rr <= 0.985
    rojo = disco & (Rr - Bb > 135) & (Rr - Gg > 55) & (Bb < 90)   # tomate: casi sin azul (la masa tostada sí tiene)
    verde = disco & (Gg > Rr + 8) & (Gg > Bb + 25)
    oscuro = disco & (L < 75) & ~rojo
    def limpio(m, k=5): return np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MedianFilter(k))) > 127
    def domo(m, radio):   # sube desde el borde de cada pieza (erosiones sucesivas ≈ distancia al borde)
        d = np.zeros(m.shape, np.float32); cur = Image.fromarray((m * 255).astype('uint8'))
        for i in range(1, radio + 1):
            cur = cur.filter(ImageFilter.MinFilter(3)); d[np.array(cur) > 127] = i
        return np.sqrt(d / radio)
    rojo, verde, oscuro = limpio(rojo, 7), limpio(verde, 3), limpio(oscuro, 5)
    # cierre: cada pieza roja entera aunque tenga semillas, brillo o salsa encima
    rojo = np.array(Image.fromarray((rojo * 255).astype('uint8')).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(13))) > 127
    alt = np.maximum.reduce([domo(rojo, 22) * 1.0, verde * 0.28, oscuro * 0.08]).astype(np.float32)
    alt = np.array(Image.fromarray((alt * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
    Image.fromarray(alt).resize((512, 512), Image.LANCZOS).save(os.path.join(a.salida, f'{a.nombre}-relieve.png'))
    print(f'relieve: rojos {100 * rojo.mean():.1f}% · verdes {100 * verde.mean():.1f}% · oscuros {100 * oscuro.mean():.1f}% de la tapa')
alto = (h_px / math.cos(theta)) / (2 * ea)                  # alto real / diámetro
json.dump({'alto': round(alto, 4), 'angulo_camara': round(math.degrees(theta), 1), 'elipse': [cx, cy, ea, eb], 'costado_px': h_px},
          open(os.path.join(a.salida, f'{a.nombre}.json'), 'w'), ensure_ascii=False, indent=1)
print(f'listo · alto/diámetro = {alto:.3f} · cámara ≈ {math.degrees(theta):.1f}° → {a.salida}')
