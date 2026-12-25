# Escenario 3D: recorrido, gestos y poses

El escenario es una sección alta (`.stage`) con un contenedor fijo (`.stage-sticky`, `100svh`) donde vive el
canvas. El scroll decide **a qué helado ir**; la animación entre helados se reproduce sola.

## Transiciones (frameState)
- Estado `vis = {cur, anim, hi, lo, lock, queue}`. Un cambio empieza al pasar un umbral (`TR_GATE` 0.05 de un
  tramo) y dura `TR_DUR` 0.72 s; nunca queda a medias. Hacia atrás es la misma animación al revés.
- La curva `easeTr` responde desde el primer cuadro; la escena aplica `easeIO`, por eso se le entrega
  `easeIOinv(easeTr(k))`.
- Histéresis `hi/lo`: si la transición termina antes de que la página llegue, no se devuelve.
- `initSettle`: 130 ms después del último scroll, la página se acomoda en el helado visible.

## Gestos (initSwipe): un helado por gesto
- Dentro del recorrido el sitio **toma el dedo** (touchmove con preventDefault): a los 18 px cambia al
  siguiente o anterior y lleva la página a ese helado (`stepTo`). Gestos rápidos se encolan (`vis.queue`).
- En la portada hacia arriba y en el último helado hacia abajo, el scroll vuelve a ser el normal.
- Rueda: una pausa de 240 ms separa gestos; la inercia del trackpad cuenta como el mismo gesto.
- Si el dedo cae sobre el helado, lo gira (no cambia de sabor): ese touchmove ya viene con preventDefault.
- Por qué: con inercia nativa, la página seguía rodando bajo el helado; un "candado" solo bloqueaba cambios
  y dejaba la página desalineada (no se movía y luego llegaba al final).

## Riel (jumpTo)
- Corte instantáneo: el helado cambia en el mismo cuadro (`vis.lock`) y la página se desliza por debajo en
  0.42 s. **No** saltar el scroll de golpe: en algunos iPhone el escenario fijo se desplaza un cuadro y
  destella.

## Safari / iPhone
- Escenario con `svh` (no `dvh`): la barra que aparece y desaparece no redimensiona el canvas.
- `vpW/vpH` con el viewport de layout; `resize()` no hace nada si el tamaño no cambió y, si cambió,
  renderiza de inmediato (evita el parpadeo). ScrollTrigger con `ignoreMobileResize`.
- Zoom bloqueado (gesture events + touchmove de 2 dedos). Si bloquearlo causara parpadeo, la persona prefiere
  quitar el bloqueo: el parpadeo es peor.

## Poses (poses())
- Móvil: los helados se apoyan por su base justo encima de la descripción y no pasan del título; escala
  común para todos medida con `EXT` (cuánto sube y baja cada foto desde el centro del vaso).
- Portada en móvil: Fresas con su tamaño de siempre, siempre debajo de los botones (se mide dónde termina
  el texto); solo baja o se achica si no cabe (Android con barras).
- Escritorio (`html.split`, ancho/alto ≥ 0.9): texto a la izquierda, helado a la derecha
  (x = 0.22·ancho, y = +0.03·alto, `fit(0.66, 0.5)`), arco a la derecha (`padding-left: 42vw`).
- La descripción no se mueve en las transiciones (solo opacidad); los nombres sí suben/bajan.
