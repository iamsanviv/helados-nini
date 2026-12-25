# De la foto a la textura 3D

Trabaja en una carpeta temporal (no en el repo). Las rutas de datos salen de `$DATOS` (por defecto
`../datos-nini` respecto a `scripts/`): `corners.json` y `orig/<slug>.webp`.

```bash
mkdir -p /ruta/trabajo && cd /ruta/trabajo
python3 <skill>/scripts/warp.py            # out_<slug>.png + warp_sheet.jpg (revisa la hoja)
python3 <skill>/scripts/clean.py [slug ...] # clean_<slug>.png + clean_sheet.jpg (antes/después)
python3 <skill>/scripts/assets.py <repo>    # escribe assets/img/helados/3d/* y la foto de la carta
```

Necesita Python con opencv (cv2), numpy y Pillow.

## corners.json (por sabor)

- `pts`: 4 puntos en la foto original: puntas izquierda y derecha del borde de la tapa (pestaña), esquina
  inferior derecha e inferior izquierda del vaso. Se llevan a la caja canónica (`RIM_Y` 520, `BOT_Y` 1139).
- `inv`: foto al revés (tapa abajo): Salpicón, Fresas.
- `tps`: pares [origen, destino] para ajuste fino (thin-plate spline). `lid`: puntos del borde real de la
  tapa para enderezarlo. `autobottom`: endereza el fondo del vaso.
- `clip`: recorta el fondo con la silueta del empaque. `margin`: holgura del recorte.
- `transplant`: pega un palito de otra foto cuando el propio falta o sale mal (Coco usa el de Chicle).

## clean.py: sombra del borde

En Lab: calcula el color de referencia de la crema lejos del borde (`D` px adentro), y corrige solo los
píxeles "tipo sombra" (algo más oscuros, sin color propio fuerte) en una franja que se desvanece hacia
adentro. No toca fruta, semillas, galleta, café ni el palito. Parámetros por sabor (`lim`, `ag`, `hd`, `D`):
Fresas es especial (borde de plástico translúcido gris, D 210). Veteado se salta (la mora llega al borde).

## Después de regenerar

`assets.py` **sobrescribe** las texturas: repite los retoques de `texturas.py` (palitos de los 12 con el
color de su tapa, entibiar Fresas/Coco, borde de Fresas con `--zona`, relleno de Salpicón), sube `?v=N` en
`texPath` y revisa con `vistas3d.js`. Si cambiaron las siluetas, vuelve a medir `EXT` en `poses()`.

## Sabor nuevo

1. Foto del producto en vaso, de frente, fondo limpio, con transparencia (o recortada).
2. Agrega sus 4 puntos en `corners.json`, corre warp → clean → assets.
3. Agrega el sabor a `FLAVORS` en `js/main.js` (nombre, frase, colores `bg`, `c`, `arch`, `lid` = color del
   plástico del palito) y su entrada en `EXT`.
4. `zona_tapa.js` para confirmar tapa y zona del palito, `texturas.py palito`, y revisión girada.
