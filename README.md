# Helados Nini · sitio oficial

Sitio estático (HTML, CSS y JS, sin compilación). Se abre con `index.html`.

## Agregar o editar puntos de venta del mapa

Edita `data/puntos.json`. Cada punto es un bloque así:

```json
{
  "nombre": "Tienda La Esquina",
  "municipio": "Neiva, Huila",
  "direccion": "Calle 10 # 5-20, barrio Centro",
  "lat": 2.9273,
  "lng": -75.2819,
  "nota": ""
}
```

Para sacar `lat` y `lng`: en Google Maps, clic derecho sobre el lugar y clic en los números que aparecen (se copian como `2.9273, -75.2819`).
`nota` es opcional (por ejemplo, "Ubicación aproximada"). El mapa se centra solo para mostrar todos los puntos.
