# Genera las imágenes del sitio desde clean_<slug>.png: textura 3D opaca con relleno exterior, silueta 357x500
# y la foto con transparencia de la carta. Uso: `python3 assets.py <repo>` desde la carpeta de trabajo.
# OJO: sobrescribe las texturas 3D; después hay que repetir los retoques de texturas.py (palitos, crema, etc.).
import numpy as np, cv2, json, os, sys
from PIL import Image
from warp import bleed
DATOS = os.environ.get('DATOS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'datos-nini'))
R = os.path.join(sys.argv[1] if len(sys.argv) > 1 else '.', 'assets/img/helados/')
for slug in json.load(open(os.path.join(DATOS, 'corners.json'))):
    w=np.array(Image.open(f'clean_{slug}.png'))
    a=w[...,3]; solid=cv2.erode((a>200).astype(np.uint8),np.ones((5,5),np.uint8))
    rgb=bleed(w[...,:3],solid); keep=solid>0; rgb[keep]=w[...,:3][keep]
    Image.fromarray(rgb).save(R+f'3d/{slug}.webp',quality=88,method=6)
    Image.fromarray(a).resize((357,500),Image.LANCZOS).save(R+f'3d/{slug}-m.png',optimize=True)
    rgba=np.dstack([rgb,a]); Image.fromarray(rgba).resize((800,1120),Image.LANCZOS).save(R+f'{slug}.webp',quality=90,method=6,exact=True)
