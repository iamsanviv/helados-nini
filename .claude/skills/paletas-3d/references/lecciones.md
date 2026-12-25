# Registro de lecciones — helados 3D

Cada entrada: lo que reportó la persona (sus palabras), la causa real, el cambio y cómo se verificó.
Las más recientes van al final. Agrega una entrada cada vez que cierres una corrección.

## Principios que salieron de todo esto

1. **La causa real casi nunca es la primera que parece.** Mide antes de corregir: valores RGB de la zona,
   máscaras, coordenadas, qué parte de la malla es (cara frontal, pared, placa).
2. **Lo que se ve en los costados viene del borde de la foto** (las paredes doblan la textura hacia
   adentro). Un color raro en el borde de la textura = franja rara al girar.
3. **Revisa girado, no de frente.** La persona arrastra el helado; casi todos los reportes fueron en vistas
   laterales, de arriba o de abajo.
4. **Un arreglo puede romper otra cosa cerca**: limpiar el borde pintó el palito; entibiar la crema
   entibió un palito blanco. Después de cada retoque, revisa las piezas vecinas.
5. **Uniforme = mismas medidas exactas**, no "proporcionales a cada uno". Y "igual a X" se refiere a la
   forma; el color de cada uno se respeta salvo que pida lo contrario.
6. **Sube versiones de archivos** (`?v=N`) o la persona verá lo viejo y dirá que no hiciste nada.

## Entradas

### Grosor y tamaño
- *"Los helados están cuadrados / gruesos"*: el cuerpo era casi un cubo. Se ajustó el grosor y se
  normalizaron todas las fotos al mismo lienzo (warp.py) para que tengan el mismo tamaño en pantalla.
- *"No todos los helados tienen el mismo tamaño (maracumango, esquineros)… sin quitarle la textura"*:
  normalización por perspectiva + ajuste fino TPS, sin recortar textura.
- *"Fresas con crema debe verse grande en la portada, exactamente como antes"*: Fresas tiene su propia pose
  en la portada (`heroFresas`, compensa que ocupa 869/1400 px de su textura).

### Sombras y color
- *"Se ve la parte sombreada, oscura… la sombra verdosa que trae la foto en el borde"* (Fresas, Coco,
  Bocadillo): `clean.py` corrige en Lab la sombra cerca del borde con parámetros por sabor + `defringe`.
- *"Quita las rayas grises tenues de Fresas"*: parámetros propios de Fresas en `clean.py` (D 210, lim 58).
- *"Se sigue viendo la sombra verdosa"* (Fresas en el celular, girada; dic. 2026): **no era la foto**.
  1) La crema de Fresas y Coco tiene verde = rojo (219,219,157); en los costados oscuros se ve oliva →
  `texturas.py entibiar`. 2) El borde de plástico translúcido del vaso (oscuro) se estiraba en los cantos →
  `texturas.py borde`. 3) La luz de contorno izquierda era celeste (0x9feeff) → blanco cálido 0xfff1e6.
  Verificado con vistas laterales en móvil y escritorio.
- *"El palito de la tapa cambió de color"* (después de lo anterior): `borde` también pintó el palito de
  Fresas, que está en el borde. Se repintó el palito (zona de `zona_tapa.js`) y ahora `borde` acepta
  `--zona` para excluirlo.

### Tapa de plástico (la saga)
- *"La base / la tapa… se sobrepone el sabor del helado"*: la tapa salía como lámina delgada (grosor de
  palito) y el cuerpo grueso la tapaba al girar; la cara de arriba mostraba el sabor (las paredes
  muestreaban hacia adentro, hacia el cuerpo).
- 1er intento: tapa desde la foto, más gruesa que el cuerpo. Fallos: la franja detectada empezaba unos px por
  debajo del borde real (veteado: 7 de 72 puntos del borde reconocidos) → la cara de arriba seguía con
  sabor; en Fresas (inclinada) bandas con dientes. Arreglos: búsqueda de ángulo, borde hasta ancho ≥ 50%,
  suavizado normalizado (no cuenta el exterior).
- *"Todas hay que arreglarlas… quiero que todas las tapas sean iguales, toma de referencia Veteado de
  mora"* + *"el helado no está centrado con la tapa"* + *"Coco/Chicle/Nevado: la tapa tiene el color del
  helado"*: se pasó a **placa 3D común**, centrada con el cuerpo; la tapa de la foto queda escondida dentro.
- Error mío: la hice **toda blanca** y con ancho proporcional a cada cuerpo. *"Veo que la tapa tiene
  diferentes formas… no te pedí que todos fueran del color blanco. Cada uno tenía su color"* → geometría
  única con medidas fijas (0.62 × 0.048 × 0.504) y color por sabor (`FLAVORS[i].lid` = color del palito).
  También se deshizo el blanqueado de las texturas de Salpicón y Maní.
- Manchitas de sabor junto al palito vistas desde arriba: el "cuello" grueso de la base del palito
  mostraba el sabor en sus cantos. Hacer el palito delgado dio aletas dentadas; lo que funcionó: recortar
  los hombros del palito y que los cantos de la base tomen el color del borde (`Nk`).
- *"Salpicón tiene verde sobrante sobre el helado"*: la tapa verde de la foto se ve más alta (se ve su cara
  de arriba en perspectiva) que la placa → `texturas.py rellenar` con reflejo de la sandía de arriba.

### Palitos
- *"En el palito de la tapa se ve distorsionado por el color del helado (revisa los demás)"*: plástico
  translúcido en la foto → `texturas.py palito` para los 12, color de su tapa, conservando relieves.

### Escenario y gestos (ver escenario.md)
- *"La cortina de colores entre helados no me convence"* → transición propia; el riel hace **corte
  instantáneo** (la persona lo eligió sobre "transición rápida").
- *"Pantallazo al usar la barra en el iPhone de un amigo"*: salto brusco de scroll con escenario fijo →
  el helado cambia en el mismo cuadro y la página se desliza por debajo.
- *"Siento lenta la transición cuando arrastro"*: umbral alto + curva que arranca lento → umbral 0.05 y
  curva que responde desde el primer cuadro (misma duración).
- *"Las animaciones se acumulan / pasa de uno a dos"* → candado suave; luego *"a veces no se mueve y llego
  al final"*: la inercia del iPhone movía la página bajo el helado → el sitio toma el gesto dentro del
  recorrido (un helado por gesto, a 18 px).
- *"La descripción sube y baja en las transiciones"* → fija (solo opacidad).
- *"Fresas está increíblemente arriba"* (móvil) → poses en móvil medidas desde el DOM y apoyadas por su base.
- *"En Android los botones se sobreponen al helado"* → botones en una fila y Fresas ubicada según dónde
  termina el texto.
- *"En la web: nombre y descripción a la izquierda, helado a la derecha"* + *"helado más grande y no tan
  abajo"* → clase `split`, pose x = 0.22·ancho, y = +0.03·alto, escala `fit(0.66, 0.5)`.
