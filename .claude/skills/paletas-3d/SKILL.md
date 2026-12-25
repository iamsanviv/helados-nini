---
name: paletas-3d
description: Método y lecciones aprendidas para los helados 3D (paletas en vaso con tapa y palito) del sitio Helados Nini, hechos con Three.js a partir de fotos — volumen desde la silueta, tapa de plástico común, palitos, limpieza de texturas (sombras verdosas, restos de la tapa de la foto, tonos que se cuelan en el plástico), iluminación, poses en el escenario y revisión visual girando el modelo. Úsala SIEMPRE que se toque algo del 3D de los helados (js/volume.js, la parte 3D de js/main.js, assets/img/helados/3d/), cuando la persona mande una captura de un helado que "se ve mal", "sombra verdosa", "la tapa", "el palito", "se sobrepone el sabor", "no está centrado", o pida agregar un sabor nuevo al 3D; y también para cualquier proyecto que convierta fotos de productos en modelos 3D girables en la web.
---

# Paletas 3D desde fotos (Helados Nini)

Cada helado del sitio es **una foto convertida en volumen**: la silueta de la foto da la forma, la foto misma
es la textura (adelante, y reflejada atrás), y los costados "doblan" la foto hacia adentro. Encima va una
**tapa de plástico 3D común a todos**, y el palito sale de la foto. Este archivo resume cómo está hecho y,
sobre todo, qué falló y por qué, para no repetirlo. El detalle de cada corrección está en
`references/lecciones.md`: léelo antes de tocar algo que ya se corrigió.

## Antes de empezar

- **Lee `references/lecciones.md`** (el registro de errores y causas reales). La mayoría de los "se ve mal"
  tienen una causa distinta a la que parece: p. ej. la "sombra verdosa" no era la foto sino el tono de la
  crema y una luz celeste.
- **Habla en español, ve al grano, no asumas.** Si no sabes la causa, mídela (valores de color, píxeles,
  coordenadas) antes de corregir. La persona prueba en iPhone 15 Pro Max (Safari y Chrome) y en Mac (Chrome).
- **Mira lo que la persona ve**: sus capturas suelen mostrar el helado **girado** (lo arrastró con el dedo).
  Reproduce esa vista con `scripts/vistas3d.js` antes y después de cada cambio. De frente casi todo se ve bien.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Volumen desde la silueta (corre en un worker) | `js/volume.js`, `js/volume-worker.js` |
| Escena, luces, tapa común, poses, gestos | `js/main.js` (`initGL`, `poses`, `frameState`, `initSwipe`) |
| Datos de cada sabor (colores, color de la tapa `lid`) | `FLAVORS` al inicio de `js/main.js` |
| Texturas 3D (opacas, con relleno exterior) y siluetas 357×500 | `assets/img/helados/3d/<slug>.webp`, `<slug>-m.png` |
| Fotos originales y puntos de normalización | `datos-nini/` (en esta skill) |
| Herramientas | `scripts/` (ver abajo) |

## Cómo se arma un helado

1. **Normalizar la foto** (`scripts/warp.py`): perspectiva por 4 esquinas a un lienzo 1000×1400, todas
   con el vaso en la misma caja. Así todas quedan del mismo tamaño en pantalla. Fotos al revés (`inv`)
   o muy inclinadas (Fresas) tienen tratamiento propio. Detalle en `references/pipeline-fotos.md`.
2. **Limpiar** (`scripts/clean.py`): corrige en Lab la sombra oscura cerca del borde sin tocar fruta,
   semillas ni el palito; `defringe` quita la línea oscura del filo.
3. **Generar** (`scripts/assets.py <repo>`): textura opaca con **relleno exterior** (bleed: el color sigue
   más allá de la silueta, para que los filos no salgan oscuros), silueta 357×500 y la foto de la carta.
4. **Volumen** (`js/volume.js`, automático en el navegador):
   - Distancia al borde (EDT) → bordes redondeados.
   - **Apertura morfológica** con un disco: lo que sobrevive es el cuerpo grueso (`BODY_HALF` 0.23); lo
     demás (palito) queda delgado (`STICK_HALF` 0.017).
   - **Paredes**: la foto "dobla" hacia adentro (`WALL_DEPTH` 0.5). Por eso cualquier color raro cerca del
     borde de la foto **aparece estirado en los costados**: limpiar el borde de la textura importa.
5. **Tapa común** (ver sección siguiente).
6. **Retoques de textura** (`scripts/texturas.py`): palitos del color de su plástico, crema, restos.

## La tapa: una sola forma para todos

Lo que pidió la persona: **todas las tapas con la misma forma (la de Veteado de mora), centradas con el
helado, y cada una con su propio color** (el de su palito: blanca, amarilla o verde). No las vuelvas todas
blancas, y no hagas la tapa a partir de la foto (cada foto tiene perspectiva y colores distintos).

Cómo funciona (`js/volume.js`, bloque "Tapa" + `js/main.js` `lidMesh`):
- **Ubicarla en la silueta**: eje del cuerpo hacia el palito (centroides cuerpo/palito) y búsqueda de ángulo
  ±30° donde el borde es más nítido (mayor caída de ancho). Así sirve para paletas derechas, al revés
  (Salpicón) e inclinadas (Fresas).
- **Franja de la tapa** = filas más anchas del lado del palito; su borde llega hasta donde el ancho baja a
  menos de la mitad (si no, las últimas filas quedan fuera y se pinta el sabor en la cara de arriba).
- **Placa**: `RoundedBoxGeometry` **única y compartida** (`LID_W` 0.62 × `LID_H` 0.048 × fondo del cuerpo
  + 2·0.022), **centrada con el cuerpo** (no con el ala de la foto), apoyada 3.5 px más allá del borde,
  derecha salvo que la foto esté claramente inclinada (>0.07 rad).
- **Lo de la foto se esconde**: la franja de la tapa de la foto queda más delgada que la placa (`LID_IN`);
  las alas que sobresalen y los "hombros" del palito se recortan de la silueta; los cantos de la base del
  palito toman el color del borde (`Nk`) para que no se cuele el sabor.
- **Color**: `FLAVORS[i].lid`. Blancos: todos `#e5e8df` (el de Veteado); si tomas el de cada foto, algunos
  salen grises por sus sombras.

## Palitos y plástico

El plástico es **translúcido**: en la foto se cuela el color del helado. Píntalo con
`texturas.py palito` usando la zona de `zona_tapa.js` y el color de su tapa; conserva luces y relieves
(logos). Después de **cualquier** retoque cerca del borde (p. ej. `texturas.py borde`), **vuelve a revisar el
palito**: está pegado al borde y es fácil pintarlo de crema por error (pasó con Fresas).

## Color y luz

- **Crema "verdosa"**: si en la crema el verde ≥ rojo (p. ej. 219,219,157), de frente se ve crema pero en los
  costados (más oscuros) se ve oliva. `texturas.py entibiar` la deja como la de Bocadillo (verde unos 5–7 por
  debajo del rojo).
- **Luces de contorno**: nada de colores fríos. Una luz celeste sobre crema se ve verde. Hoy: llave blanca,
  contorno izquierdo blanco cálido `0xfff1e6`, contorno derecho rosado.
- **Restos de la tapa de la foto sobre el helado** (Salpicón): rellénalos con `texturas.py rellenar`
  (copia reflejado lo de arriba) en vez de pintarlos de otro color.

## Revisión (no entregues sin esto)

1. `node scripts/zona_tapa.js <repo> <salida>`: confirma que cada sabor tiene tapa y que la franja y la zona
   del palito caen donde deben (mira los PNG).
2. Sirve el sitio (`python3 -m http.server 8765` en el repo) y corre
   `node scripts/vistas3d.js http://localhost:8765/ <salida> 1,2,...,12 escritorio frente,lado,arriba,abajo`
   (y `movil`). Mira la hoja de contacto: tapa igual en todos, sin sabor sobre la tapa, palitos limpios,
   sin franjas verdes o grises en los costados, sin dientes en los bordes.
3. Sube el número de versión en las rutas (`texPath` `?v=N` en `js/main.js`; `volume.js?v=N` y
   `volume-worker.js?v=N`) cuando cambien texturas o volumen: si no, el navegador muestra lo viejo y la
   persona cree que no hiciste nada.
4. Revisa que no se hayan movido las poses (`EXT` en `poses()` mide cuánto sube y baja cada foto; si cambias
   siluetas, vuelve a medirlo).

## Escenario, scroll y gestos

Lo aprendido sobre el recorrido (transiciones por umbral, un helado por gesto tomando el dedo en vez de la
inercia del iPhone, corte instantáneo del riel sin salto brusco de scroll, parpadeo de Safari, poses en
móvil y escritorio) está en `references/escenario.md`. Léelo antes de tocar `frameState`, `initSwipe`,
`initSettle`, `jumpTo` o `poses`.

## Mantener esta skill viva

Al cerrar cada corrección del 3D, **agrega una entrada a `references/lecciones.md`**: qué reportó la persona
(con sus palabras), la causa real que mediste, qué cambiaste y cómo lo verificaste. Si la lección cambia el
método (no solo un caso), actualiza también la sección correspondiente de este archivo. Si creas una
herramienta útil, guárdala en `scripts/` y nómbrala aquí. Sube la skill al repositorio con el resto del
cambio. Lo que sirva para cualquier plato o producto (no solo paletas) llévalo también a la skill general
`fotos-a-3d` (`references/lecciones-generales.md`).
