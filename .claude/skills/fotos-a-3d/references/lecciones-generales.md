# Lecciones generales (de proyectos reales)

Cada lección: qué se vio, la causa real y la solución. Agrega las nuevas al final de su sección.

## Cómo trabajar

- **Una sola foto en ángulo con fondo cargado da un resultado pobre, aunque técnicamente funcione** (pastel en
  sartén, dic. 2026: tras varias rondas de ajustes la persona dijo "no me gustó en lo absoluto"). Antes de
  construir, avisa qué calidad se puede esperar con esa foto y pide mejores fotos de entrada (ver SKILL.md §2):
  es más barato que iterar sobre una foto que no da.

- **Mide antes de corregir.** El síntoma engaña: valores RGB de la zona, la máscara, qué parte de la malla es
  (cara delantera, trasera, pared, pieza aparte). Corregir a ciegas generó varias rondas de ida y vuelta.
- **Revisa girado, no de frente.** De frente casi todo se ve bien; los reportes llegan con el objeto girado.
- **Un arreglo rompe lo de al lado.** Limpiar el borde pintó una pieza que estaba pegada al borde (un palito);
  entibiar la crema entibió un plástico blanco. Delimita la zona de cada retoque y revisa lo vecino.
- **"Todas iguales" = mismas medidas exactas**, no proporcionales. Y "igual a X" suele ser la forma: respeta el
  color propio de cada uno salvo que pidan lo contrario. Si dudas, pregunta.
- **Versiona los archivos** (`?v=N`): si no, la persona ve la versión vieja y cree que no cambiaste nada.

## Color

- **"Sombra verdosa" al girar**: (1) tonos crema con verde ≥ rojo se ven oliva en los costados oscuros →
  entibiar un poco; (2) borde de la foto con sombra o plástico translúcido, que los costados estiran → aclarar
  la franja del borde; (3) luz de contorno fría (celeste) → usar luces neutras o cálidas.
- **Filos oscuros**: el recorte deja un halo; reemplaza los primeros px del filo con el color de un poco más
  adentro y rellena el exterior (bleed). `preparar.py` lo hace.
- **Plástico o vidrio translúcido** deja ver el color de lo que hay detrás: repinta esa pieza con su color,
  conservando luces y relieves (luminancia).

## Geometría

- **Foto en 3/4 de un plato redondo** (primera prueba real, pastel en sartén): no hace falta pedir otra foto;
  la elipse de la superficie da el ángulo (sen θ = b/a) y permite armar un cilindro. El costado cerca de ±90°
  trae lo que hay al lado (plato, servilleta, mango del sartén): usar solo el frente bien visible (±48–66°)
  para todo el contorno. La tapa de `CylinderGeometry` mapea UV como uv.x = ½+½·z/r, uv.y = ½+½·x/r: la
  textura de la tapa se genera girada a propósito (no es un error al verla en un visor de imágenes).
- **Ingredientes con forma propia** (tomates cherry partidos): mejor como piezas aparte (media esfera con su
  cara cortada arriba, UV proyectadas desde arriba) que como bulto del relieve. Tamaño ≈ 1.18 × el radio de su
  mancha y alto ≈ 0.72 × radio; si quedan chicos, el tomate pintado alrededor se ve como sombra doble.
- **Atrás distinto al frente**: el espejo repite las mismas manchas en el mismo sitio; usar la tira del frente
  corrida (ida y vuelta para no tener cortes) y fundirla en los costados.
- **Masa que cuelga**: el contorno sale de la foto del costado (claro = masa → sobresale; oscuro = recipiente
  → pegado), con un canto redondeado arriba que empalma con la tapa.
- **Ingredientes encima en relieve, por color**: el tomate se distingue de la masa tostada por el azul (tomate
  B < 90, masa tostada B 84–186), no por el rojo. Medir colores de muestra antes de fijar umbrales. Cerrar
  (dilatar y erosionar) para que cada pieza suba entera pese a semillas, brillo o salsa encima.
- **Malla propia**: si las caras salen invisibles y se ve lo de atrás, el orden de los triángulos está al
  revés. Lee los mapas de relieve con interpolación bilineal o salen picos.
- **Encuadre**: escala según lo más ancho de la escena (plato, mango), no solo el objeto, para que quepa en el
  celular.
- **Vista inicial**: un redondo visto de canto (rx = 0) no se entiende; abrir con la cámara a ~25° como en la
  foto, y escalar para que quepa a lo ancho en el celular.

- **Piezas que tapan a otras al girar** (una tapa delgada tapada por el cuerpo grueso): las piezas
  rígidas y repetidas (tapas, platos, bandejas) se modelan aparte, con la misma geometría para todos,
  centradas con el cuerpo (no con la foto, que trae perspectiva), y la parte de la foto se esconde dentro.
- **Restos de la pieza de la foto** que asoman fuera de la pieza 3D: rellénalos con la textura vecina
  reflejada, en vez de pintarlos de un color plano.
- **Dientes o escalones** en bordes inclinados: la malla es más gruesa que los píxeles; suaviza las
  transiciones al menos una celda de malla (alto/G px).
- **Partes delgadas que salen gruesas** (cuello de un palito): la separación cuerpo/delgado se difumina
  cerca del cuerpo; recorta los "hombros" o fuerza delgado más allá de la unión.
- **Reverso**: en objetos vistos de frente, la foto reflejada atrás funciona. En platos vistos desde arriba,
  el reverso debe ser liso (grupos de material).

## Escenario en la web (recorridos con scroll)

- **Transición completa por umbral**, no atada al scroll a medias: el scroll decide a qué objeto ir y la
  animación se reproduce sola (≈0.7 s), con histéresis para no devolverse.
- **Un objeto por gesto**: en iPhone la inercia sigue moviendo la página; si solo bloqueas cambios, la página
  se desalinea ("no se mueve y luego llega al final"). Toma el gesto dentro del recorrido (touchmove con
  preventDefault): a ~18 px cambia al siguiente y lleva la página a su sitio. Libera el scroll normal en los
  extremos.
- **Respuesta inmediata**: umbral bajo y curva que se mueve desde el primer cuadro (no ease-in lento).
- **Saltos lejanos (barra lateral)**: cambia el objeto en el mismo cuadro y desliza la página por debajo;
  un salto brusco de scroll con contenedor `sticky` destella en algunos iPhone.
- **Safari**: contenedor con `svh` (no `dvh`), no redimensionar el canvas si el tamaño no cambió, renderizar
  inmediatamente tras un resize. El parpadeo es peor que permitir zoom.
- **Poses**: en móvil calcula tamaño y posición desde el DOM (dónde termina el título y empieza la
  descripción) y apoya cada objeto por su base; en escritorio, texto a un lado y objeto al otro.
