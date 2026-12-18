// Helados Nini — sitio oficial.
// Escena 3D con scroll, carta, historia, negocios (nevera Nini) y mapa de puntos.
// Datos del "Portafolio Oficial Helados Nini 2026" y del video de Nini (2024).

const WA = '573124308706';
const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

// Sabores con foto (páginas 4–15 del portafolio): fondo, color del nombre, arco y frase.
const FLAVORS = [
  { slug: 'fresas-con-crema', name: 'Fresas con crema', tag: 'Cremoso por dentro, pura fresa por encima', bg: '#ff9cc2', c: '#c4123f', arch: '#8f0d3a' },
  { slug: 'veteado-de-mora', name: 'Veteado de mora', tag: 'Crema y mora en cada veta', bg: '#d9a3e0', c: '#6b1145', arch: '#5a1040' },
  { slug: 'coco', name: 'Coco', tag: 'Cremosidad con sabor a playa', bg: '#8fdcf0', c: '#5a3a22', arch: '#0f7f9c' },
  { slug: 'casata-de-maracuya', name: 'Casata de maracuyá', tag: 'Dulce, ácido y muy cremoso', bg: '#ffd24a', c: '#a83f00', arch: '#d95f00' },
  { slug: 'mani', name: 'Maní', tag: 'Con trocitos de maní en cada mordisco', bg: '#f0cf98', c: '#7a3a22', arch: '#7a3a22' },
  { slug: 'chicle', name: 'Chicle', tag: 'Color y sabor para volver a ser niño', bg: '#8fe6e0', c: '#c90f74', arch: '#0a8a86' },
  { slug: 'nevado-de-cafe', name: 'Nevado de café', tag: 'Para los que no perdonan su cafecito', bg: '#d0a273', c: '#4a2a1c', arch: '#4a2a1c' },
  { slug: 'arequipe', name: 'Arequipe', tag: 'El dulce que sabe a casa', bg: '#f2b56b', c: '#7a3c10', arch: '#7a3c10' },
  { slug: 'bocadillo-con-queso', name: 'Bocadillo con queso', tag: 'La pareja más colombiana, hecha helado', bg: '#ff9a8a', c: '#981a1a', arch: '#981a1a' },
  { slug: 'cookies-and-cream', name: 'Cookies and cream', tag: 'Para los que son team galleta', bg: '#c3cad6', c: '#23252b', arch: '#3a3f4b' },
  { slug: 'salpicon', name: 'Salpicón', tag: 'Trozos de fruta, puro refresco', bg: '#b9e36b', c: '#c22a12', arch: '#ffd900' },
  { slug: 'maracumango', name: 'Maracumango', tag: 'Maracuyá y mango, 100% refrescante', bg: '#7fd0ff', c: '#b84600', arch: '#0b62a8' },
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
const TAU = Math.PI * 2;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
const imgPath = (slug) => `assets/img/helados/${slug}.webp`;
const scrollToY = (y, opts = {}) => {
  if (window.__lenis) window.__lenis.scrollTo(y, { force: true, ...opts });
  else scrollTo({ top: y, behavior: opts.immediate || RM ? 'auto' : 'smooth' });
};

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
  drawWaves($('#wavesAbout'), { opacity: 0.22, seed: 9 });
  $('#splashA').setAttribute('d', splatPath(5));
  $$('.splatPath').forEach((p, i) => p.setAttribute('d', splatPath(11 + i * 7)));

  $('#names').innerHTML = FLAVORS.map((f) => `<div class="name" style="--c:${f.c}">${esc(f.name)}</div>`).join('');
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5 12l7 7 7-7"/></svg>';
  $('#front').innerHTML = FLAVORS.map((f) => `
    <div class="fl-ui" style="--c:${f.c}">
      <p class="tagline">${esc(f.tag)}</p>
      <a class="btn btn-skip" href="#proyecto">Conoce el proyecto ${arrow}</a>
    </div>`).join('');
  $('#ticks').innerHTML = FLAVORS.map((f, i) => `<li style="--i:${i}"><button type="button" style="--c:${f.c}" data-jump="${i + 1}" aria-label="Ver ${esc(f.name)}"></button></li>`).join('');
  $('#anchors').innerHTML = FLAVORS.map((f, i) => `<div id="sabor-${i + 1}"></div>`).join('');

  const r = rng(21);
  $('#collage').innerHTML = FLAVORS.map((f, i) => `
    <a class="ci" href="#sabor-${i + 1}" data-jump="${i + 1}" style="--sh:${f.c};--r:${((r() - 0.5) * 10).toFixed(1)}deg;--d:${(-i * 0.43).toFixed(2)}s" aria-label="Ver ${esc(f.name)} en 3D">
      <span class="ci-in"><img src="${imgPath(f.slug)}" alt="Helado artesanal de ${esc(f.name)}" loading="lazy" decoding="async"><span class="ci-name">${esc(f.name)}</span></span>
    </a>`).join('');
  const words = ALL.map((n) => `<span>${esc(n)}</span>`).join('');
  $('#marquee').innerHTML = words + words;
  $('#fridge').innerHTML = fridgeSVG();
}

// ---------- Precarga con progreso real (bytes) ----------
async function preload(onProgress) {
  const urls = FLAVORS.map((f) => imgPath(f.slug));
  const sizes = new Array(urls.length).fill(0), got = new Array(urls.length).fill(0);
  const report = () => {
    const total = sizes.reduce((a, b) => a + b, 0), done = got.reduce((a, b) => a + b, 0);
    onProgress(total ? done / total : 0, done);
  };
  const one = async (u, i) => {
    try {
      const res = await fetch(u);
      if (!res.ok) throw new Error(res.status);
      sizes[i] = +res.headers.get('content-length') || 100000;
      if (!res.body || !res.body.getReader) { const b = await res.blob(); got[i] = sizes[i]; report(); return URL.createObjectURL(b); }
      const reader = res.body.getReader(), chunks = [];
      for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got[i] += value.length; report(); }
      got[i] = sizes[i] = Math.max(got[i], 1); report();
      return URL.createObjectURL(new Blob(chunks, { type: 'image/webp' }));
    } catch { return u; }
  };
  return Promise.all(urls.map(one));
}
const loadImg = (src) => new Promise((ok, ko) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = ko; im.src = src; });

// ---------- Estado de scroll del escenario ----------
const stage = $('#inicio');
let seg = innerHeight * SEG_VH, lastW = innerWidth, lastH = innerHeight;
function sizeStage(force) {
  const w = innerWidth, h = innerHeight;
  if (!force && w === lastW && Math.abs(h - lastH) < 140) return; // ignora la barra del móvil
  lastW = w; lastH = h; seg = h * SEG_VH;
  stage.style.height = `${h + SEGS * seg}px`;
  $$('#anchors div').forEach((d, i) => { d.style.top = `${(i + 1 + REST) * seg}px`; });
}
const stageTop = () => stage.getBoundingClientRect().top + scrollY;
const rawS = () => clamp(-stage.getBoundingClientRect().top / seg, 0, SEGS);
function stateAt(s) {
  const k = Math.floor(s), f = s - k;
  let from = Math.min(k, N), to = from, t = 0;
  if (f > HOLD && from < N) { to = from + 1; t = (f - HOLD) / (1 - HOLD); }
  return { from, to, t };
}
function jumpTo(i, duration = 1.6) {
  scrollToY(stageTop() + (i + REST) * seg, { duration });
}

// ---------- Capa DOM sincronizada con el escenario ----------
const ui = {};
function cacheUI() {
  ui.bg = $('#stageBg'); ui.sticky = $('.stage-sticky'); ui.arch = $('#arch'); ui.hero = $('#hero');
  ui.names = $$('#names .name'); ui.fronts = $$('#front .fl-ui'); ui.ticks = $$('#ticks button');
  ui.rail = $('#rail'); ui.railImg = $('#railImg'); ui.railName = $('#railName');
  ui.deco = $('.deco'); ui.nav = $('#nav'); ui.grab = $('#grab');
}
let lastActive = -1, peekTimer = 0;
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
    fr.style.opacity = v; fr.style.transform = `translateY(${-y * 0.6}px)`;
    fr.style.visibility = v < 0.02 ? 'hidden' : 'visible';
  }
  // Riel de sabores: posición continua del pulgar
  const active = t < 0.5 ? from : to;
  const p = clamp((s - REST - 1) / (N - 1), 0, 1);
  ui.rail.style.setProperty('--p', p.toFixed(4));
  const show = s > 0.55 && s < N + 0.62;
  ui.rail.classList.toggle('show', show);
  if (active >= 1 && active !== lastActive) {
    const f = FLAVORS[active - 1];
    ui.rail.style.setProperty('--c', f.c);
    ui.railImg.src = imgPath(f.slug); ui.railName.textContent = f.name;
    ui.ticks.forEach((b, i) => b.classList.toggle('on', i + 1 === active));
    if (lastActive >= 1) { ui.rail.classList.add('peek'); clearTimeout(peekTimer); peekTimer = setTimeout(() => ui.rail.classList.remove('peek'), 1300); }
  }
  lastActive = active;
}

// Riel: tocar o arrastrar con el dedo para recorrer los sabores con fluidez
function initRail() {
  const rail = ui.rail, track = $('.rail-track', rail);
  let drag = false, lastS = 0;
  const sAt = (y) => { const r = track.getBoundingClientRect(); return 1 + clamp((y - r.top) / r.height, 0, 1) * (N - 1) + REST; };
  const go = (s) => { lastS = s; scrollToY(stageTop() + s * seg, { immediate: true }); };
  rail.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    drag = true; rail.setPointerCapture(e.pointerId); rail.classList.add('drag');
    go(sAt(e.clientY)); e.preventDefault();
  });
  rail.addEventListener('pointermove', (e) => { if (drag) go(sAt(e.clientY)); });
  const end = () => {
    if (!drag) return;
    drag = false; rail.classList.remove('drag');
    jumpTo(clamp(Math.round(lastS - REST), 1, N), 0.7);
  };
  rail.addEventListener('pointerup', end);
  rail.addEventListener('pointercancel', end);
  rail.addEventListener('lostpointercapture', end);
  rail.addEventListener('click', (e) => { if (e.detail > 0) e.stopPropagation(); }, true); // el toque ya lo maneja el arrastre
}

// ---------- Puntero ----------
const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

// ---------- Poses del helado (en unidades del mundo) ----------
function poses(visW, visH) {
  const portrait = innerWidth / innerHeight < 0.9;
  const fit = (frac, maxWfrac) => Math.min(frac * visH, maxWfrac * visW);
  const hero = portrait
    ? { x: 0, y: -visH * 0.2, s: fit(0.36, 0.56) }
    : { x: visW * 0.22, y: -visH * 0.02, s: fit(0.6, 0.36) };
  const show = portrait
    ? { x: 0, y: -visH * 0.05, s: fit(0.46, 0.8) }
    : { x: 0, y: -visH * 0.03, s: fit(0.52, 0.55) };
  return { hero, show };
}
function poseFor(st, P) {
  const p = (i) => (i === 0 ? P.hero : P.show);
  const a = p(st.from), b = p(st.to), t = easeIO(st.t);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) };
}
// Giro y sabor a mostrar según el estado. Entre sabores el helado se encoge al girar
// y el cambio de sabor ocurre cuando está pequeño y de canto.
function spinFor(st) {
  const { from, to, t } = st;
  const e = easeIO(t);
  if (to === from) return { rot: 0, tex: Math.max(0, from - 1), dip: 0 };
  if (from === 0) return { rot: e * TAU, tex: 0, dip: Math.sin(e * Math.PI) * 0.12 };
  const rot = e < 0.5 ? e * Math.PI : (e - 1) * Math.PI;
  return { rot, tex: e < 0.5 ? from - 1 : to - 1, dip: Math.sin(e * Math.PI) * 0.8 };
}

// ---------- Volumen 3D a partir de la foto ----------
// Distancia euclidiana exacta (Felzenszwalb) para cada píxel dentro de la silueta.
function edt(inside, W, H) {
  const INF = 1e20, n = Math.max(W, H), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const out = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) out[i] = inside[i] ? INF : 0;
  const pass = (len, get, set) => {
    for (let q = 0; q < len; q++) f[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; }
    for (let q = 0; q < len; q++) set(q, d[q]);
  };
  for (let x = 0; x < W; x++) pass(H, (q) => out[q * W + x], (q, val) => { out[q * W + x] = val; });
  for (let y = 0; y < H; y++) pass(W, (q) => out[y * W + q], (q, val) => { out[y * W + q] = val; });
  for (let i = 0; i < W * H; i++) out[i] = Math.sqrt(out[i]);
  return out;
}
function boxBlur(src, W, H, r) {
  const tmp = new Float32Array(W * H), out = new Float32Array(W * H), n = 2 * r + 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (let k = -r; k <= r; k++) a += src[y * W + clamp(x + k, 0, W - 1)]; tmp[y * W + x] = a / n; }
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { let a = 0; for (let k = -r; k <= r; k++) a += tmp[clamp(y + k, 0, H - 1) * W + x]; out[y * W + x] = a / n; }
  return out;
}

// Medidas en unidades del mundo (alto de la foto = 1). El cuerpo del helado es casi un cubo:
// grosor ≈ 0.5 (similar a su ancho); el palito es una lámina delgada.
const BODY_HALF = 0.25, BODY_ROUND = 0.075, STICK_HALF = 0.017, STICK_ROUND = 0.017;

function buildVolume(THREE, img, G) {
  const aspect = img.naturalWidth / img.naturalHeight;
  const MH = 300, MW = Math.round(MH * aspect);
  const cv = document.createElement('canvas'); cv.width = MW; cv.height = MH;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0, MW, MH);
  const px = cx.getImageData(0, 0, MW, MH).data;
  const A = new Float32Array(MW * MH), inside = new Uint8Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) {
    const x = i % MW, y = (i / MW) | 0;
    A[i] = px[i * 4 + 3] / 255;
    inside[i] = A[i] >= 0.5 && x > 0 && y > 0 && x < MW - 1 && y < MH - 1 ? 1 : 0;
  }
  const D = edt(inside, MW, MH); // en píxeles
  // Cuerpo vs. palito: "apertura" de la silueta con un disco. Lo que sobrevive es el cuerpo
  // (grueso); lo angosto que desaparece (el palito, las pestañas del vaso) queda delgado.
  let maxD = 0; for (let i = 0; i < MW * MH; i++) if (D[i] > maxD) maxD = D[i];
  const r0 = Math.min(0.11 * MH, maxD * 0.6);
  const notCore = new Uint8Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) notCore[i] = D[i] > r0 ? 0 : 1;
  const D2 = edt(notCore, MW, MH); // distancia al "núcleo" del cuerpo
  let S = new Float32Array(MW * MH);
  for (let i = 0; i < MW * MH; i++) { const dist = Math.max(0, D2[i] - r0) / MH; S[i] = 1 - smooth((dist - 0.03) / 0.05); }
  S = boxBlur(S, MW, MH, 3);

  const sample = (arr, u, v) => { // u,v en [0,1], v=0 arriba
    const fx = clamp(u * MW - 0.5, 0, MW - 1), fy = clamp(v * MH - 0.5, 0, MH - 1);
    const x0 = fx | 0, y0 = fy | 0, x1 = Math.min(x0 + 1, MW - 1), y1 = Math.min(y0 + 1, MH - 1), tx = fx - x0, ty = fy - y0;
    return lerp(lerp(arr[y0 * MW + x0], arr[y0 * MW + x1], tx), lerp(arr[y1 * MW + x0], arr[y1 * MW + x1], tx), ty);
  };
  const GH = G, GW = Math.max(8, Math.round(G * aspect)), NV = (GW + 1) * (GH + 1);
  const vu = new Float32Array(NV), vv = new Float32Array(NV), va = new Float32Array(NV), vin = new Uint8Array(NV);
  for (let j = 0; j <= GH; j++) for (let i = 0; i <= GW; i++) {
    const k = j * (GW + 1) + i; vu[k] = i / GW; vv[k] = j / GH; va[k] = sample(A, vu[k], vv[k]);
    vin[k] = va[k] >= 0.5 && i > 0 && j > 0 && i < GW && j < GH ? 1 : 0;
  }
  // Vértices de fuera vecinos de la silueta: se "pegan" al contorno exacto (alfa = 0.5)
  const active = new Uint8Array(NV), U = new Float32Array(NV), V = new Float32Array(NV), edge = new Uint8Array(NV);
  for (let j = 0; j <= GH; j++) for (let i = 0; i <= GW; i++) {
    const k = j * (GW + 1) + i;
    U[k] = vu[k]; V[k] = vv[k];
    if (vin[k]) { active[k] = 1; continue; }
    let su = 0, sv = 0, c = 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii > GW || jj > GH) continue;
      const q = jj * (GW + 1) + ii; if (!vin[q]) continue;
      const tt = clamp((0.5 - va[k]) / Math.max(va[q] - va[k], 1e-4), 0, 1);
      su += lerp(vu[k], vu[q], tt); sv += lerp(vv[k], vv[q], tt); c++;
    }
    if (c) { active[k] = 1; edge[k] = 1; U[k] = su / c; V[k] = sv / c; }
  }
  // Altura (media) de cada vértice: pared recta + borde redondeado
  const Zf = new Float32Array(NV);
  for (let k = 0; k < NV; k++) {
    if (!active[k]) continue;
    const s = sample(S, U[k], V[k]);
    const H = lerp(STICK_HALF, BODY_HALF, s), R = lerp(STICK_ROUND, BODY_ROUND, s), Wl = H - R;
    const d = edge[k] ? 0 : Math.max(0, sample(D, U[k], V[k]) - 0.5) / MH;
    const q = Math.min(d / R, 1);
    Zf[k] = Wl + R * Math.sqrt(1 - (1 - q) * (1 - q));
  }
  // Triángulos de la cara frontal
  const tris = [];
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const tl = j * (GW + 1) + i, tr = tl + 1, bl = tl + GW + 1, br = bl + 1;
    const a = active[tl], b = active[tr], c = active[bl], d = active[br], n = a + b + c + d;
    if (n === 4) tris.push(tl, bl, tr, tr, bl, br);
    else if (n === 3) {
      if (!a) tris.push(tr, bl, br); else if (!b) tris.push(tl, bl, br); else if (!c) tris.push(tl, br, tr); else tris.push(tl, bl, tr);
    }
  }
  // Bordes libres → paredes laterales
  const count = new Map(), dirEdge = new Map();
  for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = tris[t + e], b = tris[t + (e + 1) % 3], key = a < b ? a * NV + b : b * NV + a;
    count.set(key, (count.get(key) || 0) + 1); dirEdge.set(key, [a, b]);
  }
  const used = new Map(); const wall = [];
  for (const [key, c] of count) if (c === 1) {
    const [a, b] = dirEdge.get(key);
    if (!used.has(a)) used.set(a, used.size); if (!used.has(b)) used.set(b, used.size);
    wall.push(a, b);
  }
  const NW = used.size, total = NV * 2 + NW * 2;
  const pos = new Float32Array(total * 3), uv = new Float32Array(total * 2);
  const put = (idx, k, z) => { pos[idx * 3] = (U[k] - 0.5) * aspect; pos[idx * 3 + 1] = 0.5 - V[k]; pos[idx * 3 + 2] = z; uv[idx * 2] = U[k]; uv[idx * 2 + 1] = 1 - V[k]; };
  for (let k = 0; k < NV; k++) { put(k, k, Zf[k]); put(NV + k, k, -Zf[k]); }
  for (const [k, w] of used) { put(2 * NV + w * 2, k, Zf[k]); put(2 * NV + w * 2 + 1, k, -Zf[k]); }
  const index = [];
  for (let t = 0; t < tris.length; t += 3) {
    index.push(tris[t], tris[t + 1], tris[t + 2]);
    index.push(NV + tris[t], NV + tris[t + 2], NV + tris[t + 1]);
  }
  const capCount = index.length;
  for (let e = 0; e < wall.length; e += 2) {
    const fa = 2 * NV + used.get(wall[e]) * 2, fb = 2 * NV + used.get(wall[e + 1]) * 2;
    index.push(fa, fa + 1, fb, fb, fa + 1, fb + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.addGroup(0, capCount, 0);                       // caras con la foto
  geo.addGroup(capCount, index.length - capCount, 1); // paredes con color suavizado
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return { geo, aspect };
}

// ---------- Escena 3D (Three.js) ----------
async function initGL(images) {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xffc2da, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 4, 6); scene.add(key);
  const rimA = new THREE.DirectionalLight(0x9feeff, 1.3); rimA.position.set(-5, 1.5, -2); scene.add(rimA);
  const rimB = new THREE.DirectionalLight(0xff7fbf, 1.1); rimB.position.set(5, -1, -2); scene.add(rimB);

  const G = innerWidth < 700 ? 96 : 128;
  function buildFlavor(img) {
    const { geo, aspect } = buildVolume(THREE, img, G);
    const map = new THREE.Texture(img); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = renderer.capabilities.getMaxAnisotropy(); map.needsUpdate = true;
    const mat = new THREE.MeshPhysicalMaterial({ map, roughness: 0.52, metalness: 0, clearcoat: 0.16, clearcoatRoughness: 0.4 });
    // Paredes: la misma foto en baja resolución (el color del borde se estira suave, sin rayas)
    const lc = document.createElement('canvas'); lc.height = 48; lc.width = Math.max(8, Math.round(48 * aspect));
    lc.getContext('2d').drawImage(img, 0, 0, lc.width, lc.height);
    const side = new THREE.CanvasTexture(lc); side.colorSpace = THREE.SRGBColorSpace;
    const wallMat = new THREE.MeshPhysicalMaterial({ map: side, roughness: 0.6, metalness: 0, clearcoat: 0.1, clearcoatRoughness: 0.5 });
    return { mat: [mat, wallMat], geo, aspect };
  }
  const built = new Array(N);
  const get = (i) => (built[i] ||= buildFlavor(images[i]));

  const group = new THREE.Group(); scene.add(group);
  const spinner = new THREE.Group(); group.add(spinner);
  const first = get(0);
  const body = new THREE.Mesh(first.geo, first.mat); spinner.add(body);

  // Sombra suave
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sctx = sc.getContext('2d'), gr = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(40,0,25,0.55)'); gr.addColorStop(1, 'rgba(40,0,25,0)');
  sctx.fillStyle = gr; sctx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  // Gotas de leche que orbitan
  const DROPS = 9;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 }), DROPS);
  const dr = rng(42), dropData = Array.from({ length: DROPS }, () => ({ r: 0.55 + dr() * 0.25, a: dr() * TAU, sp: (0.12 + dr() * 0.25) * (dr() > 0.5 ? 1 : -1), y: (dr() - 0.5) * 0.9, size: 0.011 + dr() * 0.02, ph: dr() * 6 }));
  scene.add(drops);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();

  let visW = 1, visH = 1, P, cw = 1, ch = 1;
  function resize() {
    cw = canvas.clientWidth; ch = canvas.clientHeight;
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch; camera.updateProjectionMatrix();
    visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z; visW = visH * camera.aspect;
    P = poses(visW, visH);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  // Girar el helado con el dedo o el mouse (horizontal con el dedo; en vertical la página sigue bajando)
  const user = { ry: 0, rx: 0, vy: 0, vx: 0, drag: false, last: -1e9, px: 0, py: 0, t: 0 };
  const grab = ui.grab;
  if (sessionStorage.getItem('nini-giro')) grab.classList.add('used');
  grab.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    user.drag = true; user.px = e.clientX; user.py = e.clientY; user.t = performance.now(); user.vx = user.vy = 0;
    grab.setPointerCapture(e.pointerId); grab.classList.add('on');
  });
  grab.addEventListener('pointermove', (e) => {
    if (!user.drag) return;
    const now = performance.now(), dt = Math.max(now - user.t, 8) / 1000, k = 0.0115;
    const dx = e.clientX - user.px, dy = e.clientY - user.py;
    user.ry += dx * k; user.rx = clamp(user.rx + dy * k * 0.8, -1.1, 1.1);
    user.vy = lerp(user.vy, (dx * k) / dt, 0.6); user.vx = lerp(user.vx, (dy * k * 0.8) / dt, 0.6);
    user.px = e.clientX; user.py = e.clientY; user.t = now; user.last = now;
    if (Math.abs(dx) > 2 && !grab.classList.contains('used')) { grab.classList.add('used'); sessionStorage.setItem('nini-giro', '1'); }
  });
  const endDrag = () => { if (!user.drag) return; user.drag = false; user.last = performance.now(); grab.classList.remove('on'); if (performance.now() - user.t > 90) { user.vx = user.vy = 0; } };
  grab.addEventListener('pointerup', endDrag);
  grab.addEventListener('pointercancel', endDrag);
  grab.addEventListener('lostpointercapture', endDrag);

  let cur = -1, sSm = rawS(), running = true, last = performance.now(), gx = 0, gy = 0, gw = 0, gh = 0;
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) { last = performance.now(); requestAnimationFrame(frame); } });
  io.observe(stage);

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const time = now / 1000;
    const target = rawS();
    sSm = lerp(sSm, target, 1 - Math.exp(-dt * 9));
    if (Math.abs(sSm - target) < 0.0005) sSm = target;
    const st = stateAt(sSm);
    applyUI(st, sSm);

    ptr.x = lerp(ptr.x, ptr.tx, 1 - Math.exp(-dt * 4)); ptr.y = lerp(ptr.y, ptr.ty, 1 - Math.exp(-dt * 4));
    const pose = poseFor(st, P), sp = spinFor(st);
    if (sp.tex !== cur) { cur = sp.tex; const b = get(cur); body.material = b.mat; body.geometry = b.geo; }
    const aspect = built[cur].aspect;

    // Inercia y regreso suave a la pose cuando se suelta
    if (!user.drag) {
      user.ry += user.vy * dt; user.vy *= Math.exp(-dt * 2.6);
      user.rx = clamp(user.rx + user.vx * dt, -1.1, 1.1); user.vx *= Math.exp(-dt * 4);
      if (now - user.last > 1700) {
        const home = Math.round(user.ry / TAU) * TAU, k = 1 - Math.exp(-dt * 2.2);
        user.ry = lerp(user.ry, home, k); user.rx = lerp(user.rx, 0, k);
      }
    }
    const hands = user.drag || now - user.last < 1700 ? 0 : 1;
    const idle = RM ? 0 : 1;
    const bob = Math.sin(time * 1.5) * 0.035 * idle;
    group.position.set(pose.x, pose.y + bob * pose.s + sp.dip * pose.s * 0.4, 0);
    const scl = pose.s * (1 - sp.dip);
    group.scale.setScalar(scl);
    spinner.rotation.y = (RM ? 0 : sp.rot) + (Math.sin(time * 0.55) * 0.5 * idle + ptr.x * 0.45) * hands + user.ry;
    spinner.rotation.x = (Math.sin(time * 0.8) * 0.07 * idle + ptr.y * 0.18) * hands + user.rx;
    spinner.rotation.z = Math.sin(time * 0.45) * 0.05 * idle * hands;

    shadow.position.set(pose.x, pose.y - pose.s * 0.58, -0.3);
    const ss = pose.s * (1.0 - bob * 2.5) * (1 - sp.dip);
    shadow.scale.set(ss * 1.0, ss * 0.42, 1);
    shadow.material.opacity = 0.85 - bob * 6;

    dropData.forEach((d, i) => {
      const a = d.a + time * d.sp * idle;
      v3.set(pose.x + Math.cos(a) * d.r * pose.s * 0.95, pose.y + (d.y + Math.sin(time * 0.9 + d.ph) * 0.06) * pose.s, Math.sin(a) * d.r * pose.s * 0.7);
      s3.setScalar(d.size * pose.s * (st.from === 0 && st.to === 0 ? 1 : 0.6));
      m4.compose(v3, q4, s3); drops.setMatrixAt(i, m4);
    });
    drops.instanceMatrix.needsUpdate = true;

    // Zona táctil sobre el helado (sigue su posición en pantalla)
    const ppu = ch / visH;
    const hw = Math.max(0.5 * aspect, 0.3) * scl * ppu + 12, hh = 0.5 * scl * ppu + 12;
    const nx = (group.position.x / visW + 0.5) * cw - hw, ny = (0.5 - group.position.y / visH) * ch - hh;
    if (Math.abs(nx - gx) + Math.abs(ny - gy) + Math.abs(hw * 2 - gw) + Math.abs(hh * 2 - gh) > 1) {
      gx = nx; gy = ny; gw = hw * 2; gh = hh * 2;
      grab.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px)`; grab.style.width = `${gw.toFixed(1)}px`; grab.style.height = `${gh.toFixed(1)}px`;
    }
    grab.classList.toggle('busy', sp.dip > 0.25);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  // Prepara los demás sabores poco a poco, sin bloquear
  let pre = 1;
  const later = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 700 }) : setTimeout(fn, 60));
  const idleBuild = () => { if (pre < N) { get(pre++); later(idleBuild); } };
  setTimeout(idleBuild, 700);
  requestAnimationFrame(frame);
}

// ---------- Plan B sin WebGL: el mismo recorrido con CSS 3D ----------
function initFallback(srcs) {
  document.documentElement.classList.add('no-gl');
  const img = $('#fallbackImg'); let cur = -1, sSm = rawS(), last = performance.now();
  const loop = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    sSm = lerp(sSm, rawS(), 1 - Math.exp(-dt * 9));
    const st = stateAt(sSm); applyUI(st, sSm);
    const sp = spinFor(st), t = easeIO(st.t);
    if (sp.tex !== cur) { cur = sp.tex; img.src = srcs[cur]; img.alt = FLAVORS[cur].name; }
    const portrait = innerWidth / innerHeight < 0.9;
    const hp = portrait ? [0, 18, 0.62] : [22, 0, 1.05], sh = portrait ? [0, 1, 0.9] : [0, 4, 1.1];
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
  pts = pts.filter((p) => Number.isFinite(+p.lat) && Number.isFinite(+p.lng));
  const gmaps = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
  const list = $('#plist');
  list.innerHTML = pts.length ? pts.map((p, i) => `
    <li class="pcard rv" data-i="${i}">
      <img src="assets/img/logo-nini.webp" alt="" width="46" height="46">
      <div><h3>${esc(p.nombre)}</h3><p>${esc([p.direccion, p.municipio].filter(Boolean).join(' · '))}</p>${p.nota ? `<p class="pnote">${esc(p.nota)}</p>` : ''}
      <a href="${gmaps(p)}" target="_blank" rel="noopener">Cómo llegar en Google Maps</a></div>
    </li>`).join('') : '<li class="pcard"><div><h3>Muy pronto</h3><p>Estamos actualizando nuestros puntos de venta.</p></div></li>';

  const box = $('#map');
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
    $$('.pcard[data-i]').forEach((c) => c.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const m = markers[+c.dataset.i]; map.flyTo(m.getLatLng(), 14, { duration: 1 }); m.openPopup();
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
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

// ---------- Animaciones de las secciones (GSAP) ----------
function initMotion() {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!RM && Lenis) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    if (gsap) { lenis.on('scroll', () => ScrollTrigger && ScrollTrigger.update()); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  if (!gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  const mq = gsap.to('#marquee', { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
  if (!RM) ScrollTrigger.create({ onUpdate: (self) => { const v = Math.min(Math.abs(self.getVelocity()) / 400, 6); gsap.to(mq, { timeScale: 1 + v, duration: 0.2, overwrite: true }); gsap.to(mq, { timeScale: 1, duration: 1.2, delay: 0.2 }); } });
  if (RM) return;

  // Siempre con valores finales explícitos (fromTo) para que nada quede a medio camino
  const done = { clearProps: 'transform,translate,rotate,scale,opacity' };
  gsap.utils.toArray('.sec-head').forEach((el) => gsap.fromTo(el.children, { y: 70, opacity: 0, rotate: -3 }, { y: 0, opacity: 1, rotate: 0, stagger: 0.12, duration: 0.9, ease: 'back.out(1.6)', ...done, scrollTrigger: { trigger: el, start: 'top 85%' } }));
  gsap.set('.ci-in', { y: 90, opacity: 0, scale: 0.85 }); gsap.set('.rv', { y: 60, opacity: 0 });
  ScrollTrigger.batch('.ci-in', { start: 'top 92%', onEnter: (els) => gsap.fromTo(els, { y: 90, opacity: 0, scale: 0.85 }, { y: 0, opacity: 1, scale: 1, stagger: 0.07, duration: 0.9, ease: 'back.out(1.5)', ...done }) });
  ScrollTrigger.batch('.rv', { start: 'top 90%', onEnter: (els) => gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.85, ease: 'power3.out', ...done }) });
  gsap.fromTo('.script-title', { yPercent: -110 }, { yPercent: 0, duration: 1.1, ease: 'elastic.out(1,.6)', clearProps: 'transform', scrollTrigger: { trigger: '.about', start: 'top 75%' } });
  gsap.utils.toArray('.row').forEach((row) => {
    gsap.fromTo(row.querySelector('.splat svg'), { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: 1.1, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: row, start: 'top 82%' } });
    gsap.fromTo(row.querySelector('.splat h3'), { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, delay: 0.25, ease: 'back.out(2)', ...done, scrollTrigger: { trigger: row, start: 'top 82%' } });
    gsap.fromTo(row.querySelector('p'), { x: row.classList.contains('rev') ? -80 : 80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'power3.out', ...done, scrollTrigger: { trigger: row, start: 'top 82%' } });
  });
  gsap.fromTo('.love', { y: 80, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 1, ease: 'back.out(1.4)', ...done, scrollTrigger: { trigger: '.love', start: 'top 88%' } });
  gsap.fromTo('.ccard', { x: (i) => (i % 2 ? 120 : -120), opacity: 0, rotate: (i) => (i % 2 ? 3 : -3) }, { x: 0, opacity: 1, rotate: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', ...done, scrollTrigger: { trigger: '.cards', start: 'top 85%' } });
  gsap.to('.waves-about', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
}

// Navegación: enlaces internos, saltos a sabores, barra sólida y botón flotante
function initNav() {
  document.addEventListener('click', (e) => {
    const j = e.target.closest('[data-jump]');
    if (j) { e.preventDefault(); jumpTo(+j.dataset.jump); return; }
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const m = /^sabor-(\d+)$/.exec(id);
    if (m) { e.preventDefault(); jumpTo(+m[1]); return; }
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    if (id === 'inicio') { scrollToY(0); return; }
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -70, duration: 1.4 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });
  const nav = $('#nav');
  const upd = () => {
    const b = stage.getBoundingClientRect().bottom;
    nav.classList.toggle('solid', b < 90);
    document.body.classList.toggle('past-stage', b < innerHeight * 0.6);
  };
  addEventListener('scroll', upd, { passive: true }); upd();
}

// ---------- Arranque ----------
(async function start() {
  buildContent();
  cacheUI();
  sizeStage(true);
  addEventListener('resize', () => sizeStage(false));
  initNav();
  initRail();
  initLeadForm();
  initPoints();
  applyUI(stateAt(rawS()), rawS());

  const bar = $('#loadBar'), txt = $('#loadText');
  const srcs = await preload((p, bytes) => { bar.style.width = `${Math.round(p * 100)}%`; txt.textContent = `Preparando los sabores… ${(bytes / 1048576).toFixed(1)} MB`; });
  txt.textContent = 'Sirviendo helados…';
  let ok = false;
  try {
    const images = await Promise.all(srcs.map(loadImg));
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('sin WebGL');
    await initGL(images);
    ok = true;
  } catch (err) {
    console.warn('Modo sin 3D:', err);
  }
  if (!ok) initFallback(srcs);
  initMotion();
  $('#loader').classList.add('done');
  if (location.hash) { const m = /^#sabor-(\d+)$/.exec(location.hash); if (m) jumpTo(+m[1]); }
})();
