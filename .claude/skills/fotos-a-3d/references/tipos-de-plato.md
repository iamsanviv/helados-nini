# Por tipo de plato o producto

Valores de partida para `volumen.js` (unidades del modelo: alto de la foto = 1) y qué vigilar. Ajusta mirando
las vistas giradas. Agrega aquí cada tipo nuevo que pruebes, con lo que funcionó.

## De frente o de lado (silueta → volumen)

| Tipo | cuerpo | borde | Notas |
|---|---|---|---|
| Paleta en vaso, helado en barra | 0.23 | 0.075 | Probado (Helados Nini). Tapa/palito: ver skill `paletas-3d` si existe. El plástico translúcido deja ver el sabor: repinta el palito con el color del plástico |
| Hamburguesa, sándwich de lado | 0.12–0.16 | 0.05 | Las capas (pan, carne, lechuga) se ven bien de frente; al girar mucho el costado repite la capa del borde |
| Porción de torta/pastel de lado | 0.15 | 0.03 | Cantos rectos (borde bajo). La cara cortada es la foto |
| Botella, lata, vaso | 0.18–0.25 | ≈ cuerpo·0.9 | Borde alto = sección casi redonda. Etiquetas brillantes: el brillo queda pintado |
| Caja, empaque | 0.15–0.25 | 0.01–0.02 | Cantos rectos. Mejor aún: caja real con 6 caras si hay fotos de cada lado |
| Galleta, arepa, empanada de frente | 0.04–0.07 | 0.03 | Delgado; el canto se ve como el filo de la foto estirado |
| Fruta entera (manzana, mango) | 0.25 | 0.24 | Casi esfera: borde ≈ cuerpo |
| Cucharas, palillos, hojas, tallos | (automático: `delgado`) | | Si salen gruesos, baja `nucleo`; si el cuerpo se adelgaza, súbelo |

## Desde arriba (disco con relieve)

| Tipo | cuerpo | relieveAlto | Notas |
|---|---|---|---|
| Plato servido (bandeja, almuerzo) | 0.03 | 0.05–0.07 | `--relieve` (comida) + `reverso` color del plato. Mostrar inclinado rx ≈ −55° |
| Pizza, tarta, quiche | 0.03–0.04 | 0.02–0.03 | Relieve bajo; la masa del borde puede subir con un anillo (no automático) |
| Bowl / sopa | 0.08 | 0.03 | El bowl visto desde arriba es un disco: la profundidad real del bowl no se recupera |
| Tabla de picadas, sushi | 0.03 | 0.06–0.08 | Piezas separadas suben bien si contrastan con la tabla |

Limitaciones: alimentos del mismo color que el plato no suben; lo líquido (salsas, sopas) queda plano; no se
puede girar a ver de lado.

## En ángulo (3/4)

**Redondos → cilindro (`redondo.py`).** Probado:

| Tipo | Medidas de la prueba | Notas |
|---|---|---|
| Pastel/pie en sartén de hierro (foto 1598×2000, cámara ≈25°) | elipse 800,1160,792,340 · costado 236 px · `--visible 48` · alto 0.165 · `--relieve` · domo 0.03 · relieveAlto 0.035 · mango −130 · plato=filete | La masa que cae sobre el sartén se ve bien en el costado. Tomates suben en domo; rúgula y balsámico apenas |

Sirve igual para tortas, cheesecakes, pizzas en molde, bowls (la boca del bowl es la elipse), tartas, flanes.
Si el costado no es recto (bowl que se abre, torta con base más ancha), el cilindro es una aproximación:
se podría usar un perfil (LatheGeometry) en una versión futura.

**No redondos:** no reconstruir con silueta: la silueta mezcla la cara de arriba y la de adelante y el
volumen sale deformado. Pedir otra foto, o mostrar la foto plana con inclinación suave al mover el mouse o el
teléfono.
