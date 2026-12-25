# Helados Nini — sitio oficial

- Habla en español, ve al grano y no trabajes bajo suposiciones: mide o verifica antes de afirmar.
- Sitio estático: `index.html`, `css/styles.css`, `js/main.js` (Three.js + GSAP + Lenis), `js/volume.js`.
  La persona lo ve en GitHub Pages (iamsanviv.github.io/helados-nini) y prueba en iPhone 15 Pro Max y Mac.
- **Todo lo del 3D de los helados** (volumen, tapas, palitos, texturas, luces, poses, gestos del recorrido):
  usa la skill `paletas-3d` (`.claude/skills/paletas-3d/`) y lee primero su `references/lecciones.md`.
- **Al terminar una corrección del 3D, actualiza la skill**: agrega la lección a
  `.claude/skills/paletas-3d/references/lecciones.md` (lo que dijo la persona, la causa real, el cambio, cómo
  se verificó) y, si cambia el método, la sección de `SKILL.md` que corresponda. Súbelo con el mismo commit.
- Lo que aprendas que sirva para cualquier plato o producto en 3D (no solo paletas) va también en la skill
  general `fotos-a-3d` (`.claude/skills/fotos-a-3d/references/lecciones-generales.md`).
- Cuando cambien texturas o el volumen, sube el `?v=N` de sus rutas en `js/main.js` y `js/volume-worker.js`.
