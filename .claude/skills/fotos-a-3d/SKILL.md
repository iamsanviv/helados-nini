---
name: fotos-a-3d
description: Convierte fotos de platos de comida, postres, bebidas o productos en modelos 3D que se giran con el dedo o el mouse en una página web (Three.js), sin escáner ni modelado — la silueta de la foto da la forma y la foto es la textura. Incluye cómo elegir la técnica según el plato y el ángulo de la foto (de frente/de lado, desde arriba, en ángulo, varias fotos), qué fotos pedir, preparar el recorte, armar el volumen con relieve, limpiar bordes y sombras, iluminar, revisar girando y llevarlo a un sitio. Úsala siempre que alguien quiera mostrar comida o productos "en 3D", "que giren", "que se muevan al hacer scroll", un menú o carta interactiva con platos 3D, convertir una foto en modelo 3D para la web, o cuando un modelo 3D hecho desde foto "se ve mal" (sombras raras, bordes oscuros, partes aplanadas, colores que cambian al girar).
---

# De foto a 3D para la web (platos y productos)

La técnica central: **la silueta de una foto recortada se vuelve volumen** (como inflar una galleta con la
forma de la foto), la foto se pega adelante (y reflejada atrás) y los costados "doblan" la foto hacia
adentro. No es una reconstrucción real: es una ilusión convincente mientras el objeto se vea **de frente o de
lado** y no se gire más allá de unos 60–90°. Funciona muy bien con paletas, hamburguesas, sándwiches,
porciones de torta, botellas, latas, cajas, galletas, empanadas, arepas de lado. Para platos vistos desde
arriba hay un modo con relieve. Se probó a fondo en el sitio de Helados Nini (paletas en vaso con tapa).

Antes de construir, lee `references/lecciones-generales.md`: resume errores reales y sus causas (casi nunca
la que parece). Para el detalle por tipo de plato, `references/tipos-de-plato.md`.

## 1. Elige la técnica (pregunta si no lo sabes)

Necesitas saber **qué plato es** y **desde dónde está tomada la foto**. Si la persona no lo dijo, pregúntalo;
la técnica cambia por completo.

| Foto | Técnica | Resultado |
|---|---|---|
| De frente o de lado, objeto con forma clara (paleta, hamburguesa, botella, porción de torta) | **Silueta → volumen** (`cuerpo` según grosor) | Muy convincente al girar ±60° |
| Desde arriba (plato servido, pizza, bowl, bandeja) | **Disco con relieve** (`--relieve`, `cuerpo` ~0.03, `reverso`) y mostrarlo inclinado (rx ≈ −55°) | Bien al inclinar; la comida sube en domos. No sirve para verlo de lado |
| En ángulo (3/4) y el plato es **redondo** (sartén, torta, pie, pizza, bowl, tarta) | **Cilindro desde la elipse** (`scripts/redondo.py`): la elipse de la superficie da el ángulo de cámara; se endereza la tapa y se desenrolla el costado | Muy bueno, probado con un pastel en sartén. Lo de encima (tomates, hojas) queda pintado sobre la tapa |
| En ángulo (3/4) y **no** redondo | No reconstruir con silueta. Pide fotos de frente o desde arriba; o usa la foto plana con un leve efecto de inclinación (parallax) | Si se fuerza el volumen, sale deformado |
| Varias fotos alrededor o video | Fotogrametría / Gaussian splatting con herramientas externas | Fuera de esta skill: avisa y recomienda |
| Objeto transparente o muy brillante (vidrio, gelatina, salsa líquida) | Silueta funciona para la forma, pero el brillo de la foto queda "pintado" | Avisa la limitación |

## 2. Qué fotos pedir

Pídelas **antes** de construir y di qué resultado esperar con lo que hay: con una foto en ángulo y fondo
cargado el 3D sale aproximado y poco convincente, aunque la técnica funcione.


- Fondo liso y que contraste; luz difusa (sin flash); objeto completo en el cuadro, sin cortar bordes.
- Misma distancia, altura y ángulo para toda la colección (así salen del mismo tamaño).
- De frente: cámara a la altura del centro del objeto, sin inclinar. Desde arriba: cámara perpendicular.
- Resolución: al menos 1000 px de alto del objeto.
- Si no viene recortada, hay que quitar el fondo primero (cualquier herramienta de "quitar fondo"; por
  ejemplo la de Canva si está conectada). `preparar.py` exige transparencia.

## 3. Preparar cada foto

```bash
python3 scripts/preparar.py foto.png salida/ --nombre arepa [--limpiar-borde] [--relieve] [--ocupa 0.78]
```

Genera la textura opaca con **relleno exterior** (el color sigue más allá de la silueta: así los filos no
salen oscuros en 3D), la silueta 500 px de alto, el relieve opcional y una vista previa. Todas las fotos de
una colección deben usar el mismo `--lienzo` y `--ocupa` para verse del mismo tamaño.

- `--limpiar-borde`: aclara la sombra oscura o verdosa cerca del borde. Úsalo si al girar aparecen franjas
  oscuras en los costados (los costados muestran el borde de la foto estirado).
- `--relieve` (platos desde arriba): toma el color del plato en su borde exterior y levanta en domo lo que no
  es plato. `--relieve luz` usa el brillo (solo si lo claro es lo alto). Alimentos del mismo color que el plato
  (arroz blanco en plato blanco) no suben: avísalo o pide plato de otro color.

## 3b. Redondo en ángulo (scripts/redondo.py)

No necesita recorte: trabaja sobre la foto completa.

1. Mide la elipse de la superficie de arriba (centro `cx,cy`, semiejes `a` horizontal y `b` vertical, en px) y
   el alto visible del costado en el frente. Dibuja una cuadrícula sobre la foto para leer coordenadas.
2. `python3 scripts/redondo.py foto.jpg salida/ --elipse cx,cy,a,b --costado H --solo-revisar` → mira
   `revisar.png`: la elipse cian debe seguir el borde de la superficie y la curva magenta el fondo del costado.
3. `python3 scripts/redondo.py foto.jpg salida/ --elipse ... --costado ... --nombre pastel` → tapa enderezada,
   costado desenrollado y `pastel.json` con `alto` (alto/diámetro) y el ángulo de cámara.
4. Con `--relieve` genera además lo que va encima, detectado por color: las piezas rojas/naranjas (tomates
   cherry, pimentón) salen en `-piezas.json` y el visor las arma como medias cerezas con su foto; verdes
   (hojas) y oscuros (salsas) suben poco en `-relieve.png`.
   El costado de atrás no es espejo: recorre la tira del frente corrida 40 % (ida y vuelta) y se funde a ±90°.
5. Visor: `visor.html?modo=cilindro&tapa=pastel-tapa.webp&lado=pastel-lado.webp&alto=0.165&relieve=pastel-relieve.png&piezas=pastel-piezas.json&domo=0.03&mango=-130&plato=filete`
   (`domo`: curva de la superficie; `cae`: cuánto sobresale la masa que cuelga, 0.022, sale de lo claro del
   costado; `mango`: ángulo del mango de un sartén u olla, 0 = frente; `plato=filete` o `plato=%23hex`;
   `exp`, `luz`, `ambiente`, `calido`: calibrar color contra la foto, ver sección 6).

Cerca de los lados (±90°) el costado se ve de canto y la foto trae plato, servilleta o mango: por eso todo el
contorno usa solo el frente bien visible (`--visible`, 66° por defecto; con 48° quedó limpio el pastel en
sartén). La mitad de atrás se completa reflejando la de adelante.

## 4. Volumen (scripts/volumen.js)

`Volumen.build(mask, W, H, G, opciones)` corre en un Worker, en la página o en Node. Opciones clave:

| Opción | Qué es | Guía |
|---|---|---|
| `cuerpo` | media profundidad del cuerpo | 0.23 paleta/caja · 0.15 hamburguesa · 0.12 sándwich · 0.05 galleta · 0.03 plato |
| `borde` | redondeo del canto | 0.075 general; más bajo = cantos rectos (cajas) |
| `delgado` | grosor de partes delgadas (palitos, cucharas, hojas) | 0.017 |
| `pared` | cuánto dobla la foto a los costados | 0.5; baja a 0.2–0.3 si los costados muestran manchas del interior |
| `nucleo` | disco que separa cuerpo y partes delgadas | 0.11; súbelo si partes gruesas se aplanan, bájalo si un palito sale grueso |
| `relieve`, `relieveAlto` | mapa 0..1 que suma altura solo adelante | 0.04–0.08 |

Devuelve `grupos` (frente, atrás, paredes) para poner otro material atrás (p. ej. un plato liso).

## 5. Ver y revisar (no entregues sin girarlo)

1. Copia `assets/visor.html` y `scripts/volumen.js` junto a las texturas, sirve la carpeta
   (`python3 -m http.server 8790`) y abre
   `visor.html?tex=arepa.webp&mask=arepa-m.png&cuerpo=0.12` (platos: `&relieve=...-r.png&reverso=%23f5f3ee`).
2. `node scripts/vistas.js "<url del visor>" revision/` → capturas de frente, lados, arriba, abajo y 3/4 en
   `revision/hoja.png`. Revisa: costados sin franjas grises o verdosas, filos sin halo oscuro, partes
   delgadas finas, nada aplastado, el reverso como corresponde.
3. Las personas mandan capturas del objeto **girado**: reproduce esa vista antes de corregir.

## 6. Color y luz

- Luces neutras o cálidas. Un contorno celeste o azul tiñe de verde los tonos crema y amarillos.
- Tonos neutros con el verde igual o mayor que el rojo (cremas, quesos, masas) se ven oliva en los
  costados, que salen más oscuros: entibia un poco la textura (sube el rojo 2–3%).
- `NeutralToneMapping`, exposición ~0.95, entorno `RoomEnvironment` suave, `roughness` ~0.5 (comida mate).
- **Calibra midiendo**: compara el color mediano de una zona (p. ej. la masa) en el render y en la foto, misma
  vista. Con NeutralToneMapping los tonos altos casi no responden a la exposición: hay que bajar exposición y
  luces juntas. Pastel en sartén: `exp=0.6&luz=0.6&ambiente=0.7&calido=0` → masa (214,175,115) vs foto
  (213,181,126). Esos son los valores por defecto del modo cilindro.

## 7. Llevarlo a un sitio

- Calcula el volumen en un **Worker** (no congela la página); malla `G` 104 en móvil y 144 en escritorio.
- Texturas WebP ≤ 1400 px de alto; precarga con barra de progreso; `setPixelRatio(min(dpr, 1.75))` en móvil.
- Sube un `?v=N` en las rutas de texturas y del volumen cada vez que cambien, o el navegador mostrará lo viejo.
- Para recorridos con scroll (un plato por gesto, transiciones, iPhone sin parpadeo), sigue
  `references/lecciones-generales.md` § Escenario.
- Rotación con el dedo solo si el toque cae sobre el objeto; si no, el gesto es scroll.

## 8. Mantener la skill viva

Después de cada proyecto o corrección, agrega lo aprendido a `references/lecciones-generales.md` (qué se vio,
causa real, solución) y, si es de un tipo de plato, a `references/tipos-de-plato.md`. Si en un proyecto existe
una skill específica (como `paletas-3d` en Helados Nini), lo propio del producto va allá y lo general aquí.
