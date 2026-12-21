// Helados Nini — sitio oficial.
// Escena 3D con scroll, carta, historia, negocios (nevera Nini) y mapa de puntos.
// Datos del "Portafolio Oficial Helados Nini 2026" y del video de Nini (2024).

const WA = '573124308706';
const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

// Sabores con foto (páginas 4–15 del portafolio): fondo, color del nombre, arco y frase.
const FLAVORS = [
  { slug: 'fresas-con-crema', name: 'Fresas con crema', tag: 'Cremoso por dentro, pura fresa por encima', bg: '#ff9cc2', c: '#c4123f', arch: '#8f0d3a', lid: '#e5e8df' },
  { slug: 'veteado-de-mora', name: 'Veteado de mora', tag: 'Crema y mora en cada veta', bg: '#d9a3e0', c: '#6b1145', arch: '#5a1040', lid: '#e5e8df' },
  { slug: 'coco', name: 'Coco', tag: 'Cremosidad con sabor a playa', bg: '#8fdcf0', c: '#5a3a22', arch: '#0f7f9c', lid: '#e5e8df' },
  { slug: 'casata-de-maracuya', name: 'Casata de maracuyá', tag: 'Dulce, ácido y muy cremoso', bg: '#ffd24a', c: '#a83f00', arch: '#d95f00', lid: '#eee96b' },
  { slug: 'mani', name: 'Maní', tag: 'Con trocitos de maní en cada mordisco', bg: '#f0cf98', c: '#7a3a22', arch: '#7a3a22', lid: '#e0d603' },
  { slug: 'chicle', name: 'Chicle', tag: 'Color y sabor para volver a ser niño', bg: '#8fe6e0', c: '#c90f74', arch: '#0a8a86', lid: '#e5e8df' },
  { slug: 'nevado-de-cafe', name: 'Nevado de café', tag: 'Para los que no perdonan su cafecito', bg: '#d0a273', c: '#4a2a1c', arch: '#4a2a1c', lid: '#e5e8df' },
  { slug: 'arequipe', name: 'Arequipe', tag: 'El dulce que sabe a casa', bg: '#f2b56b', c: '#7a3c10', arch: '#7a3c10', lid: '#e5e8df' },
  { slug: 'bocadillo-con-queso', name: 'Bocadillo con queso', tag: 'La pareja más colombiana, hecha helado', bg: '#ff9a8a', c: '#981a1a', arch: '#981a1a', lid: '#e5e8df' },
  { slug: 'cookies-and-cream', name: 'Cookies and cream', tag: 'Para los que son team galleta', bg: '#c3cad6', c: '#23252b', arch: '#3a3f4b', lid: '#e5e8df' },
  { slug: 'salpicon', name: 'Salpicón', tag: 'Trozos de fruta, puro refresco', bg: '#b9e36b', c: '#c22a12', arch: '#ffd900', lid: '#68ce02' },
  { slug: 'maracumango', name: 'Maracumango', tag: 'Maracuyá y mango, 100% refrescante', bg: '#7fd0ff', c: '#b84600', arch: '#0b62a8', lid: '#e0d603' },
];
// Carta completa (página 3 del portafolio), en su orden.
const ALL = ['Fresas con crema', 'Veteado de mora', 'Coco', 'Casata de maracuyá', 'Guanabanazo', 'Asaí', 'Maní', 'Chicle',
  'Nevado de café', 'Arequipe', 'Bocadillo con queso', 'Ahuyama', 'Salpicón', 'Maracumango', 'Cookies and cream'];
const HERO_BG = '#dd3b8f';
const N = FLAVORS.length;
const HOLD = 0.55;          // fracción de cada tramo en que el sabor queda quieto
const SEG_VH = 0.85;        // alto de scroll por sabor (en pantallas)
const SEGS = N + 0.65;      // tramos totales (portada + 12 sabores + cierre)
const REST = HOLD * 0.45;   // punto de reposo dentro de cada tramo
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
const TAU = Math.PI * 2;
const BODY_CY = 0.5 - (520 + 1139) / 2 / 1400;  // el vaso ocupa la misma caja en todas las fotos (y 520–1139 de 1400)
const INV = new Set(['fresas-con-crema', 'salpicon']); // fotos con el palito hacia abajo

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
const imgPath = (slug) => `assets/img/helados/${slug}.webp`;           // con transparencia (carta)
const texPath = (slug) => `assets/img/helados/3d/${slug}.webp?v=6`;    // opaca, para el 3D (v: palitos del color de su tapa)
const maskPath = (slug) => `assets/img/helados/3d/${slug}-m.png`;      // silueta, para el volumen
const scrollToY = (y, opts = {}) => {
  if (window.__lenis) window.__lenis.scrollTo(y, { force: true, ...opts });
  else scrollTo({ top: y, behavior: opts.immediate || RM ? 'auto' : 'smooth' });
};
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------- Decoración generada: ondas groovy y manchas ----------
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function drawWaves(svg, { n = 13, color = '#fff', opacity = 0.16, seed = 3 } = {}) {
  if (!svg) return;
  const r = rng(seed), W = 1000, gap = W / (n - 1);
  let paths = '';
  for (let i = -2; i < n + 2; i++) {
    const x = i * gap, a = 60 + r() * 50;
    paths += `<path d="M${x} -150 C ${x + a} 120, ${x - a} 260, ${x} 420 S ${x + a * 1.1} 720, ${x} 860 S ${x - a} 1080, ${x} 1200"/>`;
  }
  svg.setAttribute('viewBox', '0 0 1000 1000');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.innerHTML = `<g fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${gap * 0.42}" stroke-linecap="round" transform="rotate(-24 500 500)">${paths}</g>`;
}

function splatPath(seed) {
  const r = rng(seed), n = 18, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r() * 0.12;
    const arm = i % 3 === 0 ? 1.22 + r() * 0.22 : i % 3 === 1 ? 0.78 + r() * 0.08 : 0.92 + r() * 0.1;
    pts.push([Math.cos(a) * 40 * arm, Math.sin(a) * 40 * arm]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((v) => v.toFixed(1)).join(' ')} ${c2.map((v) => v.toFixed(1)).join(' ')} ${p2.map((v) => v.toFixed(1)).join(' ')}`;
  }
  for (let k = 0; k < 4; k++) {
    const a = r() * TAU, R = 56 + r() * 8, s = 3 + r() * 5, x = Math.cos(a) * R, y = Math.sin(a) * R;
    d += ` M${(x - s).toFixed(1)} ${y.toFixed(1)} a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(2 * s).toFixed(1)} 0 a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(-2 * s).toFixed(1)} 0`;
  }
  return d + 'Z';
}

// Nevera Nini ilustrada, con paletas de los colores de cada sabor
function fridgeSVG() {
  const cols = FLAVORS.map((f) => f.bg);
  let pops = '';
  for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) {
    const x = 44 + k * 36, y = 112 + row * 66, c = cols[(row * 4 + k) % cols.length];
    pops += `<g class="fp" style="--d:${((row * 4 + k) * -0.31).toFixed(2)}s"><rect x="${x}" y="${y}" width="26" height="30" rx="7" fill="${c}"/><rect x="${x + 10}" y="${y + 28}" width="6" height="14" rx="3" fill="#fff"/></g>`;
  }
  return `<svg viewBox="0 0 240 380" role="img">
    <rect x="22" y="352" width="26" height="20" rx="6" fill="#5a1040"/><rect x="192" y="352" width="26" height="20" rx="6" fill="#5a1040"/>
    <rect x="12" y="12" width="216" height="346" rx="26" fill="#fff"/>
    <path d="M12 38a26 26 0 0 1 26-26h164a26 26 0 0 1 26 26v52H12Z" fill="#ff0090"/>
    <image href="assets/img/logo-nini.webp" x="86" y="14" width="68" height="68"/>
    <rect x="30" y="100" width="180" height="236" rx="14" fill="#c9f4ff"/>
    <g fill="none" stroke="#fff" stroke-width="3" opacity=".9"><path d="M36 160h168M36 226h168M36 292h168"/></g>
    ${pops}
    <path d="M40 104 96 104 40 220Z" fill="#fff" opacity=".35"/>
    <rect x="198" y="168" width="8" height="100" rx="4" fill="#5a1040" opacity=".85"/>
  </svg>`;
}

// ---------- Contenido ----------
function buildContent() {
  drawWaves($('#waves'));
  $('#splashA').setAttribute('d', splatPath(5));

  $('#names').innerHTML = FLAVORS.map((f) => `<div class="name" style="--c:${f.c}">${esc(f.name)}</div>`).join('');
  const down = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5 12l7 7 7-7"/></svg>';
  const back = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>';
  const grid = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>';
  $('#front').innerHTML = FLAVORS.map((f) => `
    <div class="fl-ui" style="--c:${f.c}">
      <p class="tagline">${esc(f.tag)}</p>
      <div class="fl-actions">
        <button class="btn btn-back" type="button" data-back>${back} Volver a la carta</button>
        <a class="btn btn-all" href="#sabores">${grid} Ver todos los helados</a>
        <a class="btn btn-skip" href="#proyecto">Conoce el proyecto ${down}</a>
      </div>
    </div>`).join('');
  $('#ticks').innerHTML = FLAVORS.map((f, i) => `<li style="--i:${i}"><button type="button" style="--c:${f.c}" data-jump="${i + 1}" aria-label="Ver ${esc(f.name)}"></button></li>`).join('');
  $('#anchors').innerHTML = FLAVORS.map((f, i) => `<div id="sabor-${i + 1}"></div>`).join('');

  const r = rng(21);
  $('#collage').innerHTML = FLAVORS.map((f, i) => `
    <a class="ci${INV.has(f.slug) ? ' inv' : ''}" href="#sabor-${i + 1}" data-collage="${i + 1}" style="--sh:${f.c};--r:${((r() - 0.5) * 10).toFixed(1)}deg;--d:${(-i * 0.43).toFixed(2)}s" aria-label="Ver ${esc(f.name)} en 3D">
      <span class="ci-in"><img src="${imgPath(f.slug)}" alt="Helado artesanal de ${esc(f.name)}" width="800" height="1120" loading="lazy" decoding="async"><span class="ci-name">${esc(f.name)}</span></span>
    </a>`).join('');
  const words = ALL.map((n) => `<span>${esc(n)}</span>`).join('');
  $('#marquee').innerHTML = words + words;
  $('#fridge').innerHTML = fridgeSVG();
}

// ---------- Precarga con progreso real (bytes) ----------
async function preload(urls, onProgress) {
  const sizes = new Array(urls.length).fill(0), got = new Array(urls.length).fill(0);
  const report = () => {
    const total = sizes.reduce((a, b) => a + b, 0), done = got.reduce((a, b) => a + b, 0);
    onProgress(total ? done / total : 0, done);
  };
  const one = async (u, i) => {
    const type = u.endsWith('.png') ? 'image/png' : 'image/webp';
    try {
      const res = await fetch(u);
      if (!res.ok) throw new Error(res.status);
      sizes[i] = +res.headers.get('content-length') || 60000;
      if (!res.body || !res.body.getReader) { const b = await res.blob(); got[i] = sizes[i]; report(); return URL.createObjectURL(b); }
      const reader = res.body.getReader(), chunks = [];
      for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got[i] += value.length; report(); }
      got[i] = sizes[i] = Math.max(got[i], 1); report();
      return URL.createObjectURL(new Blob(chunks, { type }));
    } catch { return u; }
  };
  return Promise.all(urls.map(one));
}
const loadImg = (src) => new Promise((ok, ko) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = ko; im.src = src; });

// ---------- Estado de scroll del escenario ----------
const stage = $('#inicio');
// Tamaño de la ventana de diseño: no cambia al pellizcar (innerWidth/innerHeight sí cambian en Safari)
const vpW = () => document.documentElement.clientWidth || innerWidth;
const vpH = () => document.documentElement.clientHeight || innerHeight;
let seg = vpH() * SEG_VH, lastW = vpW(), lastH = vpH();
function sizeStage(force) {
  const w = vpW(), h = vpH();
  // Pantallas horizontales: nombre y descripción a la izquierda, helado a la derecha
  document.documentElement.classList.toggle('split', w / h >= 0.9);
  if (!force && w === lastW && Math.abs(h - lastH) < 140) return; // ignora la barra del móvil
  lastW = w; lastH = h; seg = h * SEG_VH;
  stage.style.height = `${h + SEGS * seg}px`;
  $$('#anchors div').forEach((d, i) => { d.style.top = `${(i + 1 + REST) * seg}px`; });
}
const stageTop = () => stage.getBoundingClientRect().top + scrollY;
const rawS = () => clamp(-stage.getBoundingClientRect().top / seg, 0, SEGS);
function stateAt(s) {
  s = clamp(s, 0, SEGS);
  const k = Math.floor(s), f = s - k;
  let from = Math.min(k, N), to = from, t = 0;
  if (f > HOLD && from < N) { to = from + 1; t = (f - HOLD) / (1 - HOLD); }
  return { from, to, t };
}
// snap: mostrar de inmediato el helado donde quedó la página (saltos, cortina, carga)
const snap = { on: true };

// ---------- Transiciones: cortina de color para saltos largos ----------
// Tras un salto, lo que quedó en pantalla aparece de una vez (sin esperar a la animación de scroll)
function revealInView() {
  const g = window.gsap; if (!g) return;
  $$('.rv, .ci-in, .sec-head > *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight && +getComputedStyle(el).opacity < 1) g.to(el, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out', overwrite: true, clearProps: 'transform,translate,rotate,scale,opacity' });
  });
}
let teleporting = false;
async function teleport(y, color = HERO_BG, from) {
  if (teleporting) return;
  teleporting = true;
  const w = $('#wipe');
  w.style.setProperty('--x', `${from ? from.x : innerWidth / 2}px`);
  w.style.setProperty('--y', `${from ? from.y : innerHeight / 2}px`);
  w.style.background = color;
  w.classList.remove('out'); void w.offsetWidth; w.classList.add('in');
  await wait(RM ? 0 : 430);
  scrollToY(y, { immediate: true });
  snap.on = true;
  if (window.ScrollTrigger) window.ScrollTrigger.update();
  revealInView();
  await wait(90);
  w.classList.remove('in'); w.classList.add('out');
  await wait(RM ? 0 : 560);
  w.classList.remove('out');
  teleporting = false;
}
// Desplazamiento cercano: suave. Lejano (pasaría por muchos sabores): cortina de color.
function goTo(y, color, from) {
  const dist = Math.abs(y - scrollY);
  if (dist > seg * 1.6 && !RM) return teleport(y, color, from);
  scrollToY(y, { duration: clamp(0.55 + (dist / innerHeight) * 0.3, 0.55, 1.2), easing: (t) => 1 - (1 - t) ** 3 });
}
const flavorY = (i) => stageTop() + (i + REST) * seg;
// Saltos entre sabores dentro del escenario (riel): siempre corte instantáneo al sabor elegido,
// esté al lado o lejos, sin pasar por los de en medio.
let stageS = 0; // posición visible del escenario (la que se está mostrando)
function jumpTo(i, from) {
  const s = rawS(), inStage = s > 0.02 && s < SEGS - 0.05 && stage.getBoundingClientRect().top <= 1;
  if (!inStage) return goTo(flavorY(i), i >= 1 ? FLAVORS[i - 1].bg : HERO_BG, from);
  const st = stateAt(stageS), cur = st.t < 0.5 ? st.from : st.to;
  if (i === cur) return scrollToY(flavorY(i), { duration: 0.5 });
  // Corte: el helado cambia en este mismo cuadro y la página se desliza por debajo hasta su sitio.
  // Sin salto brusco de scroll (en algunos iPhone el escenario fijo se desplaza un cuadro y destella).
  vis.cur = i; vis.anim = null; vis.lock = i;
  const release = () => { if (vis.lock === i) { vis.lock = null; newGesture(); } };
  clearTimeout(vis.lockT); vis.lockT = setTimeout(release, 900);
  scrollToY(flavorY(i), { duration: 0.42, easing: (t) => 1 - (1 - t) ** 3, onComplete: release });
}
// Estado que se dibuja en cada cuadro. El scroll solo decide A QUÉ helado ir: al pasar un umbral
// (hacia abajo o hacia arriba) la transición se reproduce sola, completa, sin quedar a medias.
const TR_DUR = 0.72;           // duración de la transición entre helados (s)
const TR_GATE = 0.05;          // cuánto hay que desplazar (en sabores) para cambiar de helado: arranca casi al tocar
const easeTr = (k) => 1 - (1 - k) ** 2.4; // arranca de una vez (sin espera) y se asienta suave
// La escena aplica easeIO al progreso; se le entrega el progreso que hace que el resultado sea easeTr
const easeIOinv = (y) => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);
const vis = { cur: 0, anim: null, hi: 0, lo: 0, lock: null, lockT: 0 };
const restOf = (i) => (i <= 0 ? 0 : i + REST);
const idxAt = (s) => clamp(Math.round(s - REST), 0, N);
// hi/lo: lo más abajo y lo más arriba que ha llegado el scroll desde el último cambio. Así, si la
// transición termina antes de que la página llegue a su sitio, no se devuelve al helado anterior:
// para volver hay que desplazarse de verdad en sentido contrario.
function wanted(s, cur) {
  if (cur < N && s > restOf(cur) + TR_GATE && s > vis.lo + TR_GATE) return clamp(Math.round(s - REST), cur + 1, N);
  if (cur > 0 && s < restOf(cur) - TR_GATE && s < vis.hi - TR_GATE) return clamp(Math.round(s - REST), 0, cur - 1);
  return cur;
}
// Candado suave: un cambio por gesto. La inercia que sobra (dedo o rueda) no encadena más cambios;
// la página se acomoda sola y el siguiente gesto vuelve a cambiar de inmediato.
const gest = { used: false, settling: false, stepping: false };
function newGesture() { gest.used = false; vis.hi = vis.lo = rawS(); }
const visTarget = () => (vis.queue != null ? vis.queue : vis.anim ? vis.anim.b : vis.cur);
function frameState(now) {
  const s = rawS();
  if (snap.on || RM) { snap.on = false; vis.lock = null; vis.queue = null; gest.used = false; vis.cur = idxAt(s); vis.anim = null; vis.hi = vis.lo = s; }
  if (vis.lock !== null) { vis.hi = vis.lo = s; const v = restOf(vis.cur); stageS = v; return { sSm: v, st: { from: vis.cur, to: vis.cur, t: 0 }, v }; }
  if (!vis.anim) {
    vis.hi = Math.max(vis.hi, s); vis.lo = Math.min(vis.lo, s);
    if (!gest.used && !gest.settling && !gest.stepping) {
      const d = wanted(s, vis.cur);
      if (d !== vis.cur) { vis.anim = { a: vis.cur, b: d, t0: now }; gest.used = true; }
    }
  }
  if (vis.anim) {
    const { a, b, t0 } = vis.anim, k = clamp((now - t0) / 1000 / TR_DUR, 0, 1);
    if (k >= 1) {
      vis.cur = b; vis.anim = null; vis.hi = vis.lo = s;
      if (vis.queue != null) { const q = vis.queue; vis.queue = null; if (q !== b) vis.anim = { a: b, b: q, t0: now }; } // gesto rápido durante la transición
    }
    else {
      const e = easeTr(k), v = lerp(restOf(a), restOf(b), e), p = easeIOinv(e);
      stageS = v;
      // siempre de menor a mayor: hacia atrás es la misma animación reproducida al revés
      return { sSm: v, st: { from: Math.min(a, b), to: Math.max(a, b), t: a < b ? p : 1 - p }, v };
    }
  }
  const v = restOf(vis.cur); stageS = v;
  return { sSm: v, st: { from: vis.cur, to: vis.cur, t: 0 }, v };
}
// Al soltar (o al terminar la inercia) la página se acomoda en el helado que se está mostrando
function initSettle() {
  let idle = 0, touching = false;
  const settle = () => {
    if (touching || teleporting || ui.railDrag || RM) return;
    if (vis.anim || gest.stepping) { later(); return; } // espera a que termine la transición en curso
    const s = rawS();
    if (s > restOf(N) + TR_GATE || stage.getBoundingClientRect().bottom < innerHeight * 0.5) { newGesture(); return; } // ya saliendo del escenario
    const y = stageTop() + restOf(visTarget()) * seg;
    if (Math.abs(scrollY - y) < 2) { newGesture(); return; }
    gest.settling = true;
    clearTimeout(gest.t); gest.t = setTimeout(() => { if (gest.settling) { gest.settling = false; newGesture(); } }, 800); // por si se interrumpe
    scrollToY(y, { duration: 0.45, easing: (t) => 1 - (1 - t) ** 3, onComplete: () => { gest.settling = false; newGesture(); } });
  };
  const later = () => { clearTimeout(idle); idle = setTimeout(settle, 130); };
  addEventListener('scroll', later, { passive: true });
  addEventListener('touchstart', () => {
    touching = true; clearTimeout(idle);
    if (vis.lock !== null) vis.lock = null;
    if (gest.settling && window.__lenis) window.__lenis.scrollTo(scrollY, { immediate: true, force: true });
    gest.settling = false; newGesture();
  }, { passive: true });
  // Rueda / trackpad: una pausa marca un gesto nuevo (la inercia del trackpad llega sin pausas)
  let lastWheel = 0;
  addEventListener('wheel', () => { const t = performance.now(); if (t - lastWheel > 220) { gest.settling = false; newGesture(); } lastWheel = t; }, { passive: true, capture: true });
  addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) { gest.settling = false; newGesture(); } });
  addEventListener('mousedown', () => { gest.settling = false; newGesture(); }, { passive: true });
  const up = () => { touching = false; later(); };
  addEventListener('touchend', up, { passive: true });
  addEventListener('touchcancel', up, { passive: true });
}

// Dentro del recorrido, cada gesto (dedo o rueda), corto o largo, pasa exactamente un helado, al instante.
// El sitio toma el gesto: la inercia del iPhone ya no arrastra la página por debajo del helado.
// En la portada hacia arriba y en el último helado hacia abajo el scroll vuelve a ser el normal.
function stepTo(dir) {
  const base = visTarget(), to = clamp(base + dir, 0, N);
  if (to === base) return false;
  gest.used = true; gest.settling = false; gest.stepping = true;
  if (vis.anim) vis.queue = to; else { vis.lock = null; vis.anim = { a: vis.cur, b: to, t0: performance.now() }; }
  const done = () => { gest.stepping = false; };
  clearTimeout(gest.st); gest.st = setTimeout(done, 1400);
  scrollToY(stageTop() + restOf(to) * seg, { duration: 0.6, easing: (t) => 1 - (1 - t) ** 3, onComplete: done });
  return true;
}
function initSwipe() {
  if (RM) return;
  const inStage = () => stage.getBoundingClientRect().top <= 1 && rawS() <= restOf(N) + 0.12 && !teleporting;
  const exits = (dir) => (dir > 0 && visTarget() === N) || (dir < 0 && visTarget() === 0);
  // Dedo
  let sy = 0, mode = 0, fired = false; // mode: 0 sin decidir, 1 lo maneja el sitio, 2 scroll normal
  addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('.rail')) { mode = 2; return; }
    sy = e.touches[0].clientY; mode = 0; fired = false;
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (mode === 2 || e.touches.length !== 1) return;
    if (e.defaultPrevented) { mode = 2; return; } // está girando el helado con el dedo
    const dy = sy - e.touches[0].clientY;
    if (mode === 0) {
      if (!inStage() || ui.railDrag) { mode = 2; return; }
      if (dy !== 0 && exits(Math.sign(dy))) { mode = 2; return; }
      mode = 1;
    }
    e.preventDefault();
    if (!fired && Math.abs(dy) >= 18) fired = stepTo(Math.sign(dy)) || fired;
  }, { passive: false });
  // Rueda / trackpad: una pausa de 240 ms separa un gesto del siguiente (la inercia del trackpad cuenta como el mismo)
  let acc = 0, last = 0, wFired = false;
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || ui.railDrag) return;
    const now = performance.now();
    if (now - last > 240) { acc = 0; wFired = false; }
    last = now;
    const dir = Math.sign(e.deltaY);
    if (!dir || !inStage()) return;
    if (!wFired && exits(dir)) return; // salir del recorrido con scroll normal
    e.preventDefault(); e.stopImmediatePropagation();
    acc += e.deltaY;
    if (!wFired && Math.abs(acc) >= 24) wFired = stepTo(Math.sign(acc));
  }, { passive: false, capture: true });
}

// ---------- Capa DOM sincronizada con el escenario ----------
const ui = { railDrag: false };
function cacheUI() {
  ui.bg = $('#stageBg'); ui.sticky = $('.stage-sticky'); ui.arch = $('#arch'); ui.hero = $('#hero');
  ui.names = $$('#names .name'); ui.fronts = $$('#front .fl-ui'); ui.ticks = $$('#ticks button');
  ui.rail = $('#rail'); ui.railName = $('#railName');
  ui.deco = $('.deco'); ui.nav = $('#nav'); ui.grab = $('#grab');
  ui.theme = $('meta[name="theme-color"]');
}
// Color de la pantalla completa (barras del navegador, zona bajo la barra flotante de Safari y rebote)
let screenColor = '';
function setScreenColor(c) {
  if (c === screenColor) return;
  screenColor = c;
  document.documentElement.style.backgroundColor = c; stage.style.backgroundColor = c;
  if (ui.theme) ui.theme.setAttribute('content', c);
}
let lastActive = -1, labelFor = -1, peekTimer = 0, inTour = false;
function setRailLabel(i) {
  if (i === labelFor || i < 1) return;
  labelFor = i;
  ui.railName.textContent = FLAVORS[i - 1].name;
  ui.rail.style.setProperty('--c', FLAVORS[i - 1].c);
}
function applyUI(st, s) {
  const { from, to, t } = st;
  const col = (i) => (i === 0 ? HERO_BG : FLAVORS[i - 1].bg);
  const bg = mix(col(from), col(to), smooth(t));
  ui.bg.style.background = bg; ui.sticky.style.background = bg;
  const ar = (i) => (i === 0 ? FLAVORS[0].arch : FLAVORS[i - 1].arch);
  ui.arch.style.background = mix(ar(from), ar(to), smooth(t));
  const archV = from === 0 ? (to === 1 ? smooth(t) : 0) : 1;
  ui.arch.style.opacity = archV;
  ui.arch.style.transform = `translateY(${(1 - archV) * 45}vh) scale(${0.85 + 0.15 * archV})`;

  const heroV = from === 0 ? 1 - smooth(t * 1.6) : 0;
  ui.hero.style.opacity = heroV;
  ui.hero.style.transform = `translateY(${-(1 - heroV) * 70}px)`;
  ui.hero.style.visibility = heroV < 0.02 ? 'hidden' : 'visible';
  ui.deco.style.opacity = heroV;

  for (let j = 0; j < N; j++) {
    const idx = j + 1;
    let v = 0, dir = 0;
    if (idx === from) { v = to !== from ? 1 - smooth(t * 2) : 1; dir = -1; }
    else if (idx === to && to !== from) { v = smooth(t * 2 - 1); dir = 1; }
    const y = (1 - v) * 70 * dir;
    const nm = ui.names[j], fr = ui.fronts[j];
    nm.style.opacity = v; nm.style.transform = `translateY(${y}px) scale(${0.92 + 0.08 * v})`;
    fr.style.opacity = v; // la descripción no se mueve: solo aparece y desaparece
    fr.style.visibility = v < 0.02 ? 'hidden' : 'visible';
  }
  // Riel: el pulgar sigue el recorrido (mientras se arrastra, sigue al dedo)
  const active = t < 0.5 ? from : to;
  if (!ui.railDrag) {
    ui.rail.style.setProperty('--p', clamp((s - REST - 1) / (N - 1), 0, 1).toFixed(4));
    if (active >= 1) setRailLabel(active);
  }
  ui.rail.classList.toggle('show', s > 0.55 && s < N + 0.62);
  const past = document.body.classList.contains('past-stage');
  if (!past) setScreenColor(col(active));
  const tour = active >= 1 && !past;
  if (tour !== inTour) { inTour = tour; document.body.classList.toggle('in-tour', tour); }
  if (active >= 1 && active !== lastActive) {
    ui.ticks.forEach((b, i) => b.classList.toggle('on', i + 1 === active));
    if (lastActive >= 1 && !ui.railDrag) { ui.rail.classList.add('peek'); clearTimeout(peekTimer); peekTimer = setTimeout(() => ui.rail.classList.remove('peek'), 1300); }
  }
  lastActive = active;
}

// Riel: tocar o arrastrar con el dedo. El pulgar y el nombre siguen al dedo al instante;
// el escenario los alcanza con un movimiento suave (velocidad limitada).
// Riel: al tocar o arrastrar, el pulgar salta de sabor en sabor y muestra el nombre (sin mover la página).
// Al soltar se viaja a ese sabor: si está cerca, con scroll suave; si está lejos, con la cortina de color.
function initRail() {
  const rail = ui.rail, track = $('.rail-track', rail);
  let pick = 1, startY = 0;
  const iAt = (y) => { const r = track.getBoundingClientRect(); return 1 + Math.round(clamp((y - r.top) / r.height, 0, 1) * (N - 1)); };
  const show = (i) => {
    pick = i;
    rail.style.setProperty('--p', ((i - 1) / (N - 1)).toFixed(4));
    setRailLabel(i);
    ui.ticks.forEach((b, k) => b.classList.toggle('pick', k + 1 === i));
  };
  rail.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    ui.railDrag = true; rail.setPointerCapture(e.pointerId); rail.classList.add('drag');
    startY = e.clientY; show(iAt(e.clientY)); e.preventDefault();
  });
  rail.addEventListener('pointermove', (e) => { if (ui.railDrag) { const i = iAt(e.clientY); if (i !== pick) show(i); } });
  const end = () => {
    if (!ui.railDrag) return;
    ui.railDrag = false; rail.classList.remove('drag');
    ui.ticks.forEach((b) => b.classList.remove('pick'));
    const t = $('.rail-thumb', rail).getBoundingClientRect();
    jumpTo(pick, { x: t.left + t.width / 2, y: t.top + t.height / 2 });
  };
  rail.addEventListener('pointerup', end);
  rail.addEventListener('pointercancel', end);
  rail.addEventListener('lostpointercapture', end);
  rail.addEventListener('click', (e) => { if (e.detail > 0) { e.stopPropagation(); e.preventDefault(); } }, true); // el toque ya lo maneja el arrastre; el teclado sigue funcionando
}

// ---------- Puntero (inclinación suave con el mouse) ----------
const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

// ---------- Poses del helado (en unidades del mundo) ----------
// Espacio libre del escenario (px): entre el título (2 líneas) y la descripción de abajo
function stageBounds() {
  if (!ui.sticky || !ui.names || !ui.fronts) return null;
  let top = 0, bot = Infinity;
  ui.names.forEach((n) => { top = Math.max(top, n.offsetTop + n.offsetHeight); });
  ui.fronts.forEach((f) => { bot = Math.min(bot, f.offsetTop); });
  const h = ui.sticky.clientHeight;
  return h && bot > top ? { top, bot, h } : null;
}
// Cuánto sube (palito) y baja (base) cada foto desde el centro del vaso, por unidad de escala (medido en las máscaras)
const EXT = {
  'fresas-con-crema': [0.285, 0.328], 'veteado-de-mora': [0.578, 0.239], coco: [0.524, 0.227], 'casata-de-maracuya': [0.517, 0.241],
  mani: [0.446, 0.243], chicle: [0.57, 0.225], 'nevado-de-cafe': [0.517, 0.235], arequipe: [0.592, 0.233],
  'bocadillo-con-queso': [0.592, 0.235], 'cookies-and-cream': [0.471, 0.253], salpicon: [0.229, 0.351], maracumango: [0.454, 0.227],
};
function poses(visW, visH) {
  const portrait = vpW() / vpH() < 0.9;
  const fit = (frac, maxWfrac) => Math.min(frac * visH, maxWfrac * visW);
  const hero = portrait
    ? { x: 0, y: -visH * 0.2, s: fit(0.36, 0.56) }
    : { x: visW * 0.22, y: -visH * 0.02, s: fit(0.6, 0.36) };
  const show = portrait
    ? { x: 0, y: -visH * 0.05, s: fit(0.46, 0.8) }
    : { x: visW * 0.22, y: visH * 0.03, s: fit(0.66, 0.5) }; // a la derecha, grande y más arriba; el texto va a la izquierda
  // Las fotos normalizadas tienen el vaso en la misma caja: se ajusta escala y centro del vaso
  const conv = (o) => ({ x: o.x, y: o.y - 0.2 * o.s, s: o.s * 1.2, k: 0.3, u: o.s });
  // Portada: Fresas con crema ocupa 869 de 1400 px de alto en su textura y su centro queda 0.0207
  // por debajo del origen; se compensa para que se vea exactamente del tamaño de antes.
  const heroFresas = (o) => ({ x: o.x, y: o.y + 0.0207 * (o.s / 0.6207), s: o.s / 0.6207, k: 0.58 * 0.6207, u: o.s });
  const base = conv(show);
  const out = { hero: heroFresas(hero), flv: FLAVORS.map(() => base) };
  const B = portrait && stageBounds();
  if (B) {
    // En móvil: todos del mismo tamaño, apoyados justo encima de la descripción (sin taparla)
    // y sin pasar del título. La base de cada foto queda a la misma altura.
    const toW = (px) => visH / 2 - (px / B.h) * visH, T = toW(B.top + 4), Bt = toW(B.bot - 14), PAD = 0.04;
    const ext = FLAVORS.map((f) => EXT[f.slug] || [0.55, 0.25]);
    const S = Math.min(base.s, ...ext.map(([up, dn]) => (T - Bt) / (up + dn + PAD)));
    out.flv = ext.map(([, dn]) => ({ x: 0, y: Bt + (dn + PAD) * S, s: S, k: 0.3, u: S / 1.2 }));
  }
  // Portada en móvil: Fresas siempre debajo de los botones. Conserva su tamaño de siempre y solo
  // baja o se achica si en esa pantalla (más baja o más angosta) no cabe entre el texto y el borde.
  const copy = portrait && ui.sticky && $('.hero-copy');
  if (copy) {
    let top = 0, el = copy;
    for (; el && el !== ui.sticky; el = el.offsetParent) top += el.offsetTop;
    const h = ui.sticky.clientHeight;
    if (el === ui.sticky && h) {
      const toW = (px) => visH / 2 - (px / h) * visH, [up, dn] = EXT['fresas-con-crema'], PAD = 0.03;
      const T = toW(top + copy.offsetHeight + 16), Bt = toW(h - 14), H0 = out.hero;
      const G = Math.max(0.05, Math.min(H0.s, (T - Bt) / (up + dn + PAD)));
      const y = clamp(H0.y, Bt + dn * G, Math.max(Bt + dn * G, T - up * G));
      out.hero = { ...H0, y, s: G, u: H0.u * (G / H0.s) };
    }
  }
  return out;
}
function poseFor(st, P) {
  const p = (i) => (i === 0 ? P.hero : P.flv[i - 1]);
  const a = p(st.from), b = p(st.to), t = easeIO(st.t);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t), k: lerp(a.k, b.k, t), u: lerp(a.u, b.u, t) };
}
// Giro y sabor según el estado. Entre sabores el helado se encoge al girar
// y el cambio ocurre cuando está pequeño y de canto.
function spinFor(st) {
  const { from, to, t } = st;
  const e = easeIO(t);
  if (to === from) return { rot: 0, tex: Math.max(0, from - 1), dip: 0 };
  if (from === 0) return { rot: e * TAU, tex: 0, dip: Math.sin(e * Math.PI) * 0.12 };
  const rot = e < 0.5 ? e * Math.PI : (e - 1) * Math.PI;
  return { rot, tex: e < 0.5 ? from - 1 : to - 1, dip: Math.sin(e * Math.PI) * 0.8 };
}

// ---------- Volumen: en un hilo de fondo (sin congelar la página) ----------
function maskData(img) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const px = x.getImageData(0, 0, c.width, c.height).data, m = new Uint8Array(c.width * c.height);
  for (let i = 0; i < m.length; i++) m[i] = px[i * 4];
  return { mask: m, w: c.width, h: c.height };
}
function makeBuilder() {
  let worker = null, seq = 0, chain = Promise.resolve();
  const pending = new Map();
  const local = (job) => (chain = chain.then(async () => {
    if (!window.NiniVolume) await loadJS('js/volume.js?v=7');
    await wait(16);
    return window.NiniVolume.build(job.mask, job.w, job.h, job.G);
  }));
  try {
    worker = new Worker('js/volume-worker.js?v=7');
    worker.onmessage = (e) => { const p = pending.get(e.data.id); if (!p) return; pending.delete(e.data.id); if (e.data.error) p.ko(new Error(e.data.error)); else p.ok(e.data); };
    worker.onerror = () => { worker = null; for (const p of pending.values()) p.ko(new Error('worker')); pending.clear(); };
  } catch { worker = null; }
  return (job) => {
    if (!worker) return local(job);
    return new Promise((ok, ko) => {
      const id = ++seq, copy = job.mask.slice();
      pending.set(id, { ok, ko });
      worker.postMessage({ id, mask: copy.buffer, w: job.w, h: job.h, G: job.G }, [copy.buffer]);
    }).catch(() => local(job));
  };
}

// ---------- Escena 3D (Three.js) ----------
async function initGL(texImgs, maskImgs) {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffc2da, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 4, 6); scene.add(key);
  const rimA = new THREE.DirectionalLight(0xfff1e6, 1.0); rimA.position.set(-5, 1.5, -2); scene.add(rimA); // contorno cálido (el celeste teñía de verde la crema)
  const rimB = new THREE.DirectionalLight(0xff7fbf, 1.0); rimB.position.set(5, -1, -2); scene.add(rimB);

  // Materiales (foto opaca) y volúmenes (calculados en segundo plano)
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const mats = texImgs.map((img) => {
    const map = new THREE.Texture(img); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso; map.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map, roughness: 0.5, metalness: 0 });
  });
  const G = MOBILE ? 104 : 144;
  const build = makeBuilder();
  const built = new Array(N).fill(null), jobs = new Array(N);
  let lidGeoShared = null;
  const lidGeo = (l) => (lidGeoShared ||= new RoundedBoxGeometry(l[3], l[4], l[5], 3, 0.012)); // una sola geometría: misma forma exacta
  const ensure = (i) => (jobs[i] ||= build({ ...maskData(maskImgs[i]), G }).then((r) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(r.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(r.normal, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(r.uv, 2));
    g.setIndex(new THREE.BufferAttribute(r.index, 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    // Tapa de plástico: la misma forma para todos (la de Veteado de mora), centrada con el cuerpo y del color de su palito
    const lid = r.lid && { geo: lidGeo(r.lid), x: r.lid[0], y: r.lid[1], rot: r.lid[2], color: FLAVORS[i].lid };
    built[i] = { geo: g, aspect: r.aspect, lid };
    return built[i];
  }));
  const first = await ensure(0);
  for (let i = 1; i < N; i++) ensure(i);

  const group = new THREE.Group(); scene.add(group);
  const spinner = new THREE.Group(); group.add(spinner);
  const body = new THREE.Mesh(first.geo, mats[0]); body.position.y = -BODY_CY; spinner.add(body);
  const lidMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: new THREE.Color('#ecebe2'), roughness: 0.38, metalness: 0 }));
  body.add(lidMesh);
  const setLid = (b) => {
    lidMesh.visible = !!b.lid;
    if (b.lid) { lidMesh.geometry = b.lid.geo; lidMesh.position.set(b.lid.x, b.lid.y, 0); lidMesh.rotation.set(0, 0, b.lid.rot); lidMesh.material.color.set(b.lid.color); }
  };
  setLid(first);

  // Sombra suave
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sctx = sc.getContext('2d'), gr = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(40,0,25,0.55)'); gr.addColorStop(1, 'rgba(40,0,25,0)');
  sctx.fillStyle = gr; sctx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  // Gotas de leche que orbitan
  const DROPS = 9;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 }), DROPS);
  const dr = rng(42), dropData = Array.from({ length: DROPS }, () => ({ r: 0.6 + dr() * 0.25, a: dr() * TAU, sp: (0.12 + dr() * 0.25) * (dr() > 0.5 ? 1 : -1), y: (dr() - 0.5) * 0.9, size: 0.011 + dr() * 0.02, ph: dr() * 6 }));
  scene.add(drops);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();

  let visW = 1, visH = 1, P, cw = 1, ch = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === cw && h === ch)) return;
    cw = w; ch = h;
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch; camera.updateProjectionMatrix();
    visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z; visW = visH * camera.aspect;
    P = poses(visW, visH);
    renderer.render(scene, camera); // sin cuadro en blanco al cambiar de tamaño
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  onLayout = () => { if (P) P = poses(visW, visH); };
  onLayout();

  // ---- Girar el helado: solo si el dedo (o el mouse) toca el helado. Si no, la página baja. ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let busy = false;
  const onIceCream = (x, y) => {
    if (busy) return false;
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    body.updateWorldMatrix(true, false);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(body, false).length > 0;
  };
  const user = { ry: 0, rx: 0, vy: 0, vx: 0, drag: false, last: -1e9, px: 0, py: 0, t: 0 };
  const grab = ui.grab;
  grab.querySelector('.grab-txt').textContent = MOBILE ? 'Toca el helado y gíralo' : 'Arrastra el helado para girarlo';
  if (sessionStorage.getItem('nini-giro')) grab.classList.add('used');
  const startDrag = (x, y) => { user.drag = true; user.px = x; user.py = y; user.t = performance.now(); user.vx = user.vy = 0; document.body.classList.add('spinning'); };
  const moveDrag = (x, y) => {
    const now = performance.now(), dt = Math.max(now - user.t, 8) / 1000, k = MOBILE ? 0.013 : 0.0105;
    const dx = x - user.px, dy = y - user.py;
    user.ry += dx * k; user.rx = clamp(user.rx + dy * k * 0.85, -1.2, 1.2);
    user.vy = lerp(user.vy, (dx * k) / dt, 0.5); user.vx = lerp(user.vx, (dy * k * 0.85) / dt, 0.5);
    user.px = x; user.py = y; user.t = now; user.last = now;
    if (Math.hypot(dx, dy) > 2 && !grab.classList.contains('used')) { grab.classList.add('used'); sessionStorage.setItem('nini-giro', '1'); }
  };
  const endDrag = () => {
    if (!user.drag) return;
    user.drag = false; user.last = performance.now(); document.body.classList.remove('spinning');
    if (performance.now() - user.t > 90) user.vx = user.vy = 0;
  };
  const sticky = ui.sticky;
  const blocked = (el) => el.closest('a,button,input,select,.rail,.hero-copy');
  // Táctil: se decide al tocar. Si el dedo cae sobre el helado, el gesto lo gira; si no, se hace scroll normal.
  let touchId = null;
  sticky.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || blocked(e.target)) return;
    const t = e.touches[0];
    if (!onIceCream(t.clientX, t.clientY)) return;
    touchId = t.identifier; startDrag(t.clientX, t.clientY);
  }, { passive: true });
  sticky.addEventListener('touchmove', (e) => {
    if (touchId === null) return;
    const t = [...e.changedTouches].find((x) => x.identifier === touchId);
    if (!t) return;
    e.preventDefault(); moveDrag(t.clientX, t.clientY);
  }, { passive: false });
  const touchEnd = (e) => { if (touchId !== null && [...e.changedTouches].some((x) => x.identifier === touchId)) { touchId = null; endDrag(); } };
  sticky.addEventListener('touchend', touchEnd);
  sticky.addEventListener('touchcancel', touchEnd);
  // Mouse
  sticky.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button > 0 || blocked(e.target) || !onIceCream(e.clientX, e.clientY)) return;
    e.preventDefault(); startDrag(e.clientX, e.clientY);
    const mv = (ev) => moveDrag(ev.clientX, ev.clientY);
    const up = () => { endDrag(); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  let hoverT = 0;
  sticky.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || user.drag) return;
    const now = performance.now(); if (now - hoverT < 120) return; hoverT = now;
    sticky.classList.toggle('can-grab', !blocked(e.target) && onIceCream(e.clientX, e.clientY));
  });

  let cur = 0, sSm = rawS(), lastApplied = -1, running = true, last = performance.now(), gx = 0, gy = 0, gw = 0, gh = 0;
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) { last = performance.now(); requestAnimationFrame(frame); } });
  io.observe(stage);

  function frame(now) {
    if (!running) return;
    const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
    const time = now / 1000;
    const fs = frameState(now);
    const st = fs.st;
    if (fs.v !== lastApplied) { applyUI(st, fs.v); lastApplied = fs.v; }

    ptr.x = lerp(ptr.x, ptr.tx, 1 - Math.exp(-dt * 4)); ptr.y = lerp(ptr.y, ptr.ty, 1 - Math.exp(-dt * 4));
    const pose = poseFor(st, P), sp = spinFor(st);
    if (sp.tex !== cur && built[sp.tex]) { cur = sp.tex; body.geometry = built[cur].geo; body.material = mats[cur]; setLid(built[cur]); }
    const aspect = built[cur].aspect;
    busy = sp.dip > 0.25;

    // Inercia y regreso suave a la pose cuando se suelta
    if (!user.drag) {
      user.ry += user.vy * dt; user.vy *= Math.exp(-dt * 2.6);
      user.rx = clamp(user.rx + user.vx * dt, -1.2, 1.2); user.vx *= Math.exp(-dt * 4);
      if (now - user.last > 1700) {
        const home = Math.round(user.ry / TAU) * TAU, k = 1 - Math.exp(-dt * 2.2);
        user.ry = lerp(user.ry, home, k); user.rx = lerp(user.rx, 0, k);
      }
    }
    const hands = user.drag || now - user.last < 1700 ? 0 : 1;
    const idle = RM ? 0 : 1;
    const bob = Math.sin(time * 1.5) * 0.035 * idle;
    group.position.set(pose.x, pose.y + bob * pose.u + sp.dip * pose.u * 0.4, 0);
    const scl = pose.s * (1 - sp.dip);
    group.scale.setScalar(scl);
    spinner.rotation.y = (RM ? 0 : sp.rot) + (Math.sin(time * 0.55) * 0.5 * idle + ptr.x * 0.45) * hands + user.ry;
    spinner.rotation.x = (Math.sin(time * 0.8) * 0.07 * idle + ptr.y * 0.18) * hands + user.rx;
    spinner.rotation.z = Math.sin(time * 0.45) * 0.05 * idle * hands;

    shadow.position.set(pose.x, pose.y - pose.s * pose.k, -0.3);
    const ss = pose.u * (1.0 - bob * 2.5) * (1 - sp.dip);
    shadow.scale.set(ss * 1.0, ss * 0.42, 1);
    shadow.material.opacity = 0.85 - bob * 6;

    for (let i = 0; i < DROPS; i++) {
      const d = dropData[i], a = d.a + time * d.sp * idle;
      v3.set(pose.x + Math.cos(a) * d.r * pose.u * 0.95, pose.y + (d.y + Math.sin(time * 0.9 + d.ph) * 0.06) * pose.u, Math.sin(a) * d.r * pose.u * 0.7);
      s3.setScalar(d.size * pose.u * (st.from === 0 && st.to === 0 ? 1 : 0.6));
      m4.compose(v3, q4, s3); drops.setMatrixAt(i, m4);
    }
    drops.instanceMatrix.needsUpdate = true;

    // La pista "gira el helado" se ubica bajo el helado
    const ppu = ch / visH;
    const hw = 0.31 * scl * ppu, hh = (pose.k - 0.07) * scl * ppu;
    const nx = (group.position.x / visW + 0.5) * cw - hw, ny = (0.5 - group.position.y / visH) * ch - hh;
    if (Math.abs(nx - gx) + Math.abs(ny - gy) + Math.abs(hw * 2 - gw) + Math.abs(hh * 2 - gh) > 1) {
      gx = nx; gy = ny; gw = hw * 2; gh = hh * 2;
      grab.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px)`; grab.style.width = `${gw.toFixed(1)}px`; grab.style.height = `${gh.toFixed(1)}px`;
    }
    grab.classList.toggle('busy', busy);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // Sube las texturas a la GPU poco a poco, para que el primer giro de cada sabor no tironee
  const later = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 800 }) : setTimeout(fn, 80));
  let up = 1; const upload = () => { if (up < N) { renderer.initTexture(mats[up++].map); later(upload); } };
  later(upload);
}

// ---------- Plan B sin WebGL: el mismo recorrido con CSS 3D ----------
function initFallback(srcs) {
  document.documentElement.classList.add('no-gl');
  const img = $('#fallbackImg'); let cur = -1, sSm = rawS(), last = performance.now();
  const loop = (now) => {
    const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
    const fs = frameState(now);
    const st = fs.st; applyUI(st, fs.v);
    const sp = spinFor(st), t = easeIO(st.t);
    if (sp.tex !== cur) { cur = sp.tex; img.src = srcs[cur]; img.alt = FLAVORS[cur].name; }
    const portrait = vpW() / vpH() < 0.9;
    const hp = portrait ? [0, 13, 1.0] : [22, -6, 1.69], sh = portrait ? [0, 6, 1.05] : [0, 8, 1.25];
    const a = st.from === 0 ? hp : sh, b = st.to === 0 ? hp : sh;
    const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), s = lerp(a[2], b[2], t) * (1 - sp.dip);
    const tm = now / 1000, idle = RM ? 0 : 1;
    img.style.transform = `translate(calc(-50% + ${x}vw), calc(-50% + ${y + Math.sin(tm * 1.5) * idle}vh)) scale(${s}) perspective(900px) rotateY(${(RM ? 0 : sp.rot) * 57.3 + Math.sin(tm * 0.55) * 18 * idle}deg)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// ---------- Formulario para negocios → WhatsApp ----------
function initLeadForm() {
  const form = $('#leadForm'), err = $('#formErr');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const missing = [...form.querySelectorAll('[required]')].filter((el) => !String(el.value).trim());
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    if (missing.length) {
      missing.forEach((el) => el.setAttribute('aria-invalid', 'true'));
      err.textContent = 'Completa los campos marcados para poder escribirte.';
      missing[0].focus();
      return;
    }
    err.textContent = '';
    const msg = `Hola Helados Nini 👋 Me interesa tener una nevera Nini en mi negocio.\n\n• Negocio: ${d.negocio.trim()}\n• Tipo: ${d.tipo}\n• Barrio y municipio: ${d.lugar.trim()}\n• Mi nombre: ${d.nombre.trim()}`;
    const w = window.open(waLink(msg), '_blank', 'noopener');
    if (!w) location.href = waLink(msg);
  });
}

// ---------- Mapa de puntos de venta (Leaflet + OpenStreetMap, sin llave) ----------
const LEAFLET = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/';
const loadCSS = (href) => new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = ok; l.onerror = ok; document.head.append(l); });
const loadJS = (src) => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.append(s); });
const NEIVA = [2.9273, -75.2819];

async function initPoints() {
  let pts = [];
  try { const r = await fetch('data/puntos.json'); if (r.ok) pts = await r.json(); } catch { /* sin datos */ }
  // Los puntos sin coordenadas van en la lista con su dirección; en el mapa solo los que tienen coordenadas
  const hasXY = (p) => p.lat != null && p.lng != null && Number.isFinite(+p.lat) && Number.isFinite(+p.lng);
  const city = (p) => (p.municipio && p.municipio !== 'Huila' ? `${p.municipio}, Huila` : 'Huila');
  const gmaps = (p) => (hasXY(p)
    ? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`
    : p.direccion ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.nombre}, ${p.direccion}, ${city(p)}, Colombia`)}` : '');
  const mapPts = pts.filter(hasXY);
  const list = $('#plist');
  // Acordeón: cerrada, cada tarjeta muestra nombre y municipio; al abrirla, dirección, nota y cómo llegar
  list.innerHTML = pts.length ? pts.map((p, k) => `
    <li class="pcard rv"${hasXY(p) ? ` data-i="${mapPts.indexOf(p)}"` : ''}>
      <button class="pc-head" type="button" aria-expanded="false" aria-controls="pc-${k}">
        <img src="assets/img/logo-nini.webp" alt="" width="40" height="40">
        <span class="pc-name"><b>${esc(p.nombre)}</b><small>${esc(p.municipio || '')}</small></span>
        <svg class="pc-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div class="pc-body" id="pc-${k}" role="region"><div class="pc-in">
        ${p.direccion ? `<p>${esc(p.direccion)}</p>` : ''}${p.nota ? `<p class="pnote">${esc(p.nota)}</p>` : ''}
        ${gmaps(p) ? `<a href="${gmaps(p)}" target="_blank" rel="noopener">Cómo llegar en Google Maps</a>` : ''}
      </div></div>
    </li>`).join('') : '<li class="pcard open"><div class="pc-body"><div class="pc-in"><h3>Muy pronto</h3><p>Estamos actualizando nuestros puntos de venta.</p></div></div></li>';
  const openCard = (c, on) => {
    $$('.pcard.open', list).forEach((o) => { if (o !== c) { o.classList.remove('open'); $('.pc-head', o).setAttribute('aria-expanded', 'false'); } });
    c.classList.toggle('open', on); $('.pc-head', c).setAttribute('aria-expanded', String(on));
    if (on && c.dataset.i != null) list.dispatchEvent(new CustomEvent('pc-open', { detail: +c.dataset.i }));
  };
  $$('.pc-head', list).forEach((h) => h.addEventListener('click', () => { const c = h.closest('.pcard'); openCard(c, !c.classList.contains('open')); }));

  const box = $('#map');
  pts = mapPts;
  if (!pts.length) { // sin coordenadas todavía: solo la lista, a todo lo ancho
    box.closest('.map-grid').classList.add('no-map');
    return;
  }
  const go = async () => {
    try {
      await loadCSS(`${LEAFLET}leaflet.css`); await loadJS(`${LEAFLET}leaflet.js`);
    } catch { $('#mapFail').hidden = false; $('#mapUnlock').hidden = true; return; }
    const L = window.L, touch = matchMedia('(pointer: coarse)').matches;
    const map = L.map(box, { scrollWheelZoom: false, dragging: !touch, tap: false, zoomControl: true }).setView(NEIVA, 11);
    let ok = 0, bad = 0;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).on('tileload', () => { ok++; }).on('tileerror', () => { bad++; if (bad > 6 && !ok) $('#mapFail').hidden = false; }).addTo(map);
    const icon = L.divIcon({ className: 'pin', html: '<span><img src="assets/img/logo-nini.webp" alt=""></span>', iconSize: [48, 60], iconAnchor: [24, 58], popupAnchor: [0, -54] });
    const markers = pts.map((p) => L.marker([+p.lat, +p.lng], { icon, title: p.nombre }).addTo(map).bindPopup(
      `<b>${esc(p.nombre)}</b><br>${esc([p.direccion, p.municipio].filter(Boolean).join(' · '))}${p.nota ? `<br><i>${esc(p.nota)}</i>` : ''}<br><a href="${gmaps(p)}" target="_blank" rel="noopener">Cómo llegar</a>`));
    const bounds = L.latLngBounds([NEIVA, ...pts.map((p) => [+p.lat, +p.lng])]);
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 13 });
    // Abrir una tarjeta lleva el mapa a su pin; tocar un pin abre su tarjeta
    list.addEventListener('pc-open', (e) => { const m = markers[e.detail]; map.flyTo(m.getLatLng(), 14, { duration: 1 }); m.openPopup(); });
    markers.forEach((m, i) => m.on('click', () => { const c = $(`.pcard[data-i="${i}"]`, list); if (c && !c.classList.contains('open')) { c.classList.add('open'); $$('.pcard.open', list).forEach((o) => { if (o !== c) o.classList.remove('open'); }); $$('.pc-head', list).forEach((h) => h.setAttribute('aria-expanded', String(h.closest('.pcard') === c))); } }));
    // En pantallas táctiles el mapa se activa con un toque, para no atrapar el scroll de la página
    const unlock = $('#mapUnlock');
    if (!touch) unlock.hidden = true;
    else {
      unlock.addEventListener('click', () => { map.dragging.enable(); unlock.hidden = true; });
      new IntersectionObserver(([e]) => { if (!e.isIntersecting) { map.dragging.disable(); unlock.hidden = false; } }).observe(box);
    }
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '700px 0px' });
  io.observe(box);
}


// ---------- Animaciones de las secciones ----------
function initMotion() {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!RM && Lenis) {
    const lenis = new Lenis({ lerp: 0.12, smoothWheel: true, syncTouch: false });
    window.__lenis = lenis;
    if (gsap) { lenis.on('scroll', () => ScrollTrigger && ScrollTrigger.update()); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  if (!gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // la barra de Safari al aparecer/ocultarse no recalcula nada
  const mq = gsap.to('#marquee', { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
  if (RM) return;

  // Siempre con valores finales explícitos (fromTo) para que nada quede a medio camino
  const done = { clearProps: 'transform,translate,rotate,scale,opacity' };
  gsap.utils.toArray('.sec-head').forEach((el) => gsap.fromTo(el.children, { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out', ...done, scrollTrigger: { trigger: el, start: 'top 85%' } }));
  gsap.set('.ci-in', { y: 80, opacity: 0, scale: 0.88 }); gsap.set('.rv', { y: 50, opacity: 0 });
  ScrollTrigger.batch('.ci-in', { start: 'top 94%', onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, scale: 1, stagger: 0.06, duration: 0.8, ease: 'back.out(1.4)', ...done }) });
  ScrollTrigger.batch('.rv', { start: 'top 90%', onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: 'power3.out', ...done }) });
  const line = $('.tl-line i');
  if (line) gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
  gsap.fromTo('.ccard', { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out', ...done, scrollTrigger: { trigger: '.cards', start: 'top 85%' } });
}

// ---------- Navegación: enlaces, saltos a sabores, volver a la carta ----------
let returnY = null;
function setReturning(on) {
  document.body.classList.toggle('returning', on);
  if (!on) returnY = null;
}
function initNav() {
  document.addEventListener('click', (e) => {
    const from = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : null;
    // Clic en un helado de la carta → su vista 3D, con opción de volver
    const c = e.target.closest('[data-collage]');
    if (c) {
      e.preventDefault();
      returnY = scrollY;
      const i = +c.dataset.collage;
      teleport(flavorY(i), FLAVORS[i - 1].bg, from).then(() => setReturning(true));
      return;
    }
    if (e.target.closest('[data-back]')) {
      e.preventDefault();
      const y = returnY;
      if (y == null) return;
      teleport(y, '#dd3b8f', from).then(() => setReturning(false));
      return;
    }
    const j = e.target.closest('[data-jump]');
    if (j) { e.preventDefault(); jumpTo(+j.dataset.jump, from); return; }
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const m = /^sabor-(\d+)$/.exec(id);
    if (m) { e.preventDefault(); jumpTo(+m[1], from); return; }
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    $('#nav').classList.remove('open');
    if (id === 'inicio') { goTo(0, HERO_BG, from); return; }
    let top = 0; for (let n = el; n; n = n.offsetParent) top += n.offsetTop; // sin contar transformaciones de las animaciones
    const y = top - (el.tagName === 'FORM' ? 92 : 70);
    const sec = getComputedStyle(el.closest('section') || el).backgroundColor;
    goTo(y, sec && sec !== 'rgba(0, 0, 0, 0)' ? sec : '#fff6fb', from);
  });
  const nav = $('#nav');
  let ticking = false;
  const upd = () => {
    ticking = false;
    const b = stage.getBoundingClientRect().bottom;
    nav.classList.toggle('solid', b < 90);
    const past = b < innerHeight * 0.6;
    document.body.classList.toggle('past-stage', past);
    if (past && inTour) { inTour = false; document.body.classList.remove('in-tour'); }
    if (past) setScreenColor('#ffffff');
    if (returnY != null && !teleporting && (past || rawS() < 0.5)) setReturning(false);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
}

// Títulos: si una palabra no cabe (p. ej. Maracumango), se achica la letra hasta que quepa
let onLayout = () => {};
function fitNames() {
  if (!ui.names) return;
  ui.names.forEach((n) => {
    n.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(n).fontSize), guard = 40;
    while (n.scrollWidth > n.clientWidth + 1 && fs > 26 && guard--) { fs -= 2; n.style.fontSize = `${fs}px`; }
  });
  onLayout();
}

// ---------- Arranque ----------
// Sin zoom con pellizco (Safari en iPhone ignora user-scalable=no)
function blockZoom() {
  const stop = (e) => e.preventDefault();
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, stop, { passive: false }));
  // Dos dedos (o escala distinta de 1) = pellizco: se cancela. Con un dedo el scroll sigue igual.
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
  // el doble toque ya lo quita touch-action: manipulation (CSS)
}

(async function start() {
  blockZoom();
  buildContent();
  cacheUI();
  sizeStage(true);
  fitNames();
  if (document.fonts) document.fonts.ready.then(fitNames);
  let fitW = vpW();
  addEventListener('resize', () => { sizeStage(false); if (vpW() !== fitW) { fitW = vpW(); fitNames(); } });
  initNav();
  initRail();
  initSettle();
  initSwipe();
  initLeadForm();
  initPoints();
  applyUI(stateAt(rawS()), rawS());

  const bar = $('#loadBar'), txt = $('#loadText');
  let ok = false;
  const probe = document.createElement('canvas');
  const hasGL = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
  if (hasGL) {
    try {
      const urls = [...FLAVORS.map((f) => texPath(f.slug)), ...FLAVORS.map((f) => maskPath(f.slug))];
      const srcs = await preload(urls, (p, bytes) => { bar.style.width = `${Math.round(p * 100)}%`; txt.textContent = `Preparando los sabores… ${(bytes / 1048576).toFixed(1)} MB`; });
      txt.textContent = 'Sirviendo helados…';
      const imgs = await Promise.all(srcs.map(loadImg));
      await initGL(imgs.slice(0, N), imgs.slice(N));
      ok = true;
    } catch (err) {
      console.warn('Modo sin 3D:', err);
    }
  }
  if (!ok) initFallback(FLAVORS.map((f) => imgPath(f.slug)));
  initMotion();
  $('#loader').classList.add('done');
  if (location.hash) { const m = /^#sabor-(\d+)$/.exec(location.hash); if (m) { scrollToY(flavorY(+m[1]), { immediate: true }); snap.on = true; } }
})();
