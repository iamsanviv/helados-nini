// Helados Nini — escena 3D con scroll, animaciones y contenido.
// Datos tomados del "Portafolio Oficial Helados Nini 2026".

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
// Carta completa (página 3), en su orden y con sus colores.
const ALL = [
  ['Fresas con crema', '#c4123f'], ['Veteado de mora', '#6b1145'], ['Coco', '#5a3a22'], ['Casata de maracuyá', '#a83f00'],
  ['Guanabanazo', '#22703a'], ['Asaí', '#4b1a66'], ['Maní', '#7a3a22'], ['Chicle', '#c90f74'], ['Nevado de café', '#4a2a1c'],
  ['Arequipe', '#7a3c10'], ['Bocadillo con queso', '#981a1a'], ['Ahuyama', '#b04f00'], ['Salpicón', '#c22a12'],
  ['Maracumango', '#b84600'], ['Cookies and cream', '#23252b'],
];
const HERO_BG = '#dd3b8f';
const N = FLAVORS.length;
const HOLD = 0.55;          // fracción de cada tramo en que el sabor queda quieto
const SEG_VH = 0.85;        // alto de scroll por sabor (en pantallas)
const SEGS = N + 0.65;      // tramos totales (portada + 12 sabores + cierre)
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

// ---------- Decoración generada: ondas groovy y manchas ----------
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function drawWaves(svg, { n = 13, color = '#fff', opacity = 0.16, seed = 3 } = {}) {
  const r = rng(seed), W = 1000, H = 1000, gap = W / (n - 1);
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
    const a = (i / n) * Math.PI * 2 + r() * 0.12;
    const arm = i % 3 === 0 ? 1.22 + r() * 0.22 : i % 3 === 1 ? 0.78 + r() * 0.08 : 0.92 + r() * 0.1;
    pts.push([Math.cos(a) * 40 * arm, Math.sin(a) * 40 * arm]);
  }
  // Catmull-Rom cerrado → Bézier
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((v) => v.toFixed(1)).join(' ')} ${c2.map((v) => v.toFixed(1)).join(' ')} ${p2.map((v) => v.toFixed(1)).join(' ')}`;
  }
  for (let k = 0; k < 4; k++) { // gotas
    const a = r() * Math.PI * 2, R = 56 + r() * 8, s = 3 + r() * 5, x = Math.cos(a) * R, y = Math.sin(a) * R;
    d += ` M${(x - s).toFixed(1)} ${y.toFixed(1)} a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(2 * s).toFixed(1)} 0 a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(-2 * s).toFixed(1)} 0`;
  }
  return d + 'Z';
}

// ---------- Contenido ----------
function buildContent() {
  drawWaves($('#waves'));
  drawWaves($('#wavesAbout'), { opacity: 0.22, seed: 9 });
  $('#splashA').setAttribute('d', splatPath(5));
  $$('.splatPath').forEach((p, i) => p.setAttribute('d', splatPath(11 + i * 7)));

  $('#names').innerHTML = FLAVORS.map((f) => `<div class="name" style="--c:${f.c}">${esc(f.name)}</div>`).join('');
  $('#front').innerHTML = FLAVORS.map((f) => `
    <div class="fl-ui" style="--c:${f.c}">
      <p class="tagline">${esc(f.tag)}</p>
      <a class="btn" href="${waLink(`Hola Helados Nini, quiero pedir helado de ${f.name}`)}" target="_blank" rel="noopener">Pedir ${esc(f.name)}</a>
    </div>`).join('');
  $('#dots').innerHTML = FLAVORS.map((f, i) => `<li><button type="button" style="--c:${f.c}" data-jump="${i + 1}" aria-label="${esc(f.name)}"><span>${esc(f.name)}</span></button></li>`).join('');
  $('#anchors').innerHTML = FLAVORS.map((f, i) => `<div id="sabor-${i + 1}"></div>`).join('');

  $('#grid').innerHTML = FLAVORS.map((f, i) => `
    <article class="card reveal-card" style="--bg:${f.bg};--ink:${f.c};--arch:${f.arch};--d:${(-i * 0.37).toFixed(2)}s">
      <div class="card-in">
        <div class="c-arch"></div>
        <img class="c-img" src="${imgPath(f.slug)}" alt="Helado artesanal de ${esc(f.name)}" loading="lazy" decoding="async">
        <h3>${esc(f.name)}</h3>
        <p>${esc(f.tag)}</p>
        <a class="btn" href="${waLink(`Hola Helados Nini, quiero pedir helado de ${f.name}`)}" target="_blank" rel="noopener">Pedir por WhatsApp</a>
      </div>
    </article>`).join('');
  $('#chips').innerHTML = ALL.map(([n, c]) => `<li style="--c:${c}">${esc(n)}</li>`).join('');
  const words = ALL.map(([n]) => `<span>${esc(n)}</span>`).join('');
  $('#marquee').innerHTML = words + words;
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
      sizes[i] = +res.headers.get('content-length') || 150000;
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
  $$('#anchors div').forEach((d, i) => { d.style.top = `${(i + 1 + HOLD * 0.45) * seg}px`; });
}
const rawS = () => clamp(-stage.getBoundingClientRect().top / seg, 0, SEGS);
function stateAt(s) {
  const k = Math.floor(s), f = s - k;
  let from = Math.min(k, N), to = from, t = 0;
  if (f > HOLD && from < N) { to = from + 1; t = (f - HOLD) / (1 - HOLD); }
  return { from, to, t };
}
function jumpTo(i) {
  const y = stage.offsetTop + (i + HOLD * 0.45) * seg;
  if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.6 });
  else scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
}

// ---------- Capa DOM sincronizada con el escenario ----------
const ui = {};
function cacheUI() {
  ui.bg = $('#stageBg'); ui.sticky = $('.stage-sticky'); ui.arch = $('#arch'); ui.hero = $('#hero');
  ui.names = $$('#names .name'); ui.fronts = $$('#front .fl-ui'); ui.dots = $$('#dots button'); ui.dotsWrap = $('#dots');
  ui.deco = $('.deco'); ui.nav = $('#nav');
}
function applyUI(st) {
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
  const active = t < 0.5 ? from : to;
  ui.dots.forEach((d, i) => d.classList.toggle('on', i + 1 === active));
  ui.dotsWrap.style.opacity = active >= 1 ? 1 : 0;
  ui.dotsWrap.style.pointerEvents = active >= 1 ? 'auto' : 'none';
}

// ---------- Puntero ----------
const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

// ---------- Poses del helado (en unidades del mundo) ----------
function poses(visW, visH) {
  const portrait = innerWidth / innerHeight < 0.9;
  const fit = (frac, maxWfrac) => Math.min(frac * visH, (maxWfrac * visW) / 1.0);
  const hero = portrait
    ? { x: 0, y: -visH * 0.2, s: fit(0.4, 0.62) }
    : { x: visW * 0.22, y: -visH * 0.02, s: fit(0.66, 0.4) };
  const show = portrait
    ? { x: 0, y: -visH * 0.01, s: fit(0.42, 0.7) }
    : { x: 0, y: -visH * 0.03, s: fit(0.55, 0.6) };
  return { hero, show };
}
function poseFor(st, P) {
  const p = (i) => (i === 0 ? P.hero : P.show);
  const a = p(st.from), b = p(st.to), t = easeIO(st.t);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) };
}
// Giro y textura a mostrar según el estado
function spinFor(st) {
  const { from, to, t } = st;
  const e = easeIO(t);
  if (to === from) return { rot: 0, tex: Math.max(0, from - 1), dip: 0 };
  if (from === 0) return { rot: e * Math.PI * 2, tex: 0, dip: Math.sin(e * Math.PI) * 0.12 };
  const rot = e < 0.5 ? e * Math.PI : (e - 1) * Math.PI; // de canto en e=0.5 → cambio de sabor
  return { rot, tex: e < 0.5 ? from - 1 : to - 1, dip: Math.sin(e * Math.PI) * 0.22 };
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
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xffc2da, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(3, 4, 6); scene.add(key);
  const rimA = new THREE.DirectionalLight(0x7fe8ff, 1.4); rimA.position.set(-5, 1.5, -3); scene.add(rimA);
  const rimB = new THREE.DirectionalLight(0xff4fa8, 1.2); rimB.position.set(5, -1, -3); scene.add(rimB);

  // Mapas de relieve a partir de la silueta de cada foto: el helado se "infla" en volumen.
  const SEGS_GEO = innerWidth < 700 ? 150 : 220;
  const geo = new THREE.PlaneGeometry(1, 1, SEGS_GEO, SEGS_GEO);
  const THICK = 0.1;
  function buildFlavor(img) {
    const S = 512, aspect = img.naturalWidth / img.naturalHeight;
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, S, S);
    const px = cx.getImageData(0, 0, S, S).data;
    const INF = 1e9, d = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      d[i] = px[i * 4 + 3] > 127 && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? INF : 0;
    }
    const D1 = 1, D2 = Math.SQRT2;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x; if (!d[i]) continue;
      d[i] = Math.min(d[i], d[i - 1] + D1, d[i - S] + D1, d[i - S - 1] + D2, d[i - S + 1] + D2);
    }
    for (let y = S - 2; y > 0; y--) for (let x = S - 2; x > 0; x--) {
      const i = y * S + x; if (!d[i]) continue;
      d[i] = Math.min(d[i], d[i + 1] + D1, d[i + S] + D1, d[i + S + 1] + D2, d[i + S - 1] + D2);
    }
    const R = S * 0.13, h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const q = Math.min(d[i] / R, 1);
      h[i] = q * (2 - q); // perfil suave: sin paredes verticales al girar
    }
    // Suavizado (quita los escalones de la distancia) — dos pasadas de caja separable
    const tmp = new Float32Array(S * S), K = 3;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        let a = 0; for (let k = -K; k <= K; k++) a += h[y * S + clamp(x + k, 0, S - 1)];
        tmp[y * S + x] = a / (2 * K + 1);
      }
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        let a = 0; for (let k = -K; k <= K; k++) a += tmp[clamp(y + k, 0, S - 1) * S + x];
        h[y * S + x] = a / (2 * K + 1);
      }
    }
    // Cierra el borde: el suavizado deja un hilo de altura en la silueta → se recorta a cero
    for (let i = 0; i < S * S; i++) h[i] = d[i] ? Math.max(0, (h[i] - 0.07) / 0.93) : 0;
    // Relieve real en la malla (precisión float, sin bandas de 8 bits)
    const g = geo.clone(), pos = g.attributes.position, uv = g.attributes.uv;
    const sample = (u, v) => {
      const fx = clamp(u * (S - 1), 0, S - 1), fy = clamp((1 - v) * (S - 1), 0, S - 1);
      const x0 = fx | 0, y0 = fy | 0, x1 = Math.min(x0 + 1, S - 1), y1 = Math.min(y0 + 1, S - 1), tx = fx - x0, ty = fy - y0;
      return lerp(lerp(h[y0 * S + x0], h[y0 * S + x1], tx), lerp(h[y1 * S + x0], h[y1 * S + x1], tx), ty);
    };
    for (let i = 0; i < pos.count; i++) pos.setZ(i, sample(uv.getX(i), uv.getY(i)) * THICK);
    // Normales calculadas con la escala real (ancho = aspect) para que el brillo sea correcto
    for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) * aspect);
    g.computeVertexNormals();
    for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) / aspect);
    const nrmAttr = g.attributes.normal;
    for (let i = 0; i < nrmAttr.count; i++) { // corrige la normal al deshacer la escala en x
      const nx = nrmAttr.getX(i) * aspect, ny = nrmAttr.getY(i), nz = nrmAttr.getZ(i), l = Math.hypot(nx, ny, nz);
      nrmAttr.setXYZ(i, nx / l, ny / l, nz / l);
    }
    const map = new THREE.Texture(img); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = renderer.capabilities.getMaxAnisotropy(); map.needsUpdate = true;
    const mat = new THREE.MeshPhysicalMaterial({
      map, roughness: 0.5, metalness: 0, clearcoat: 0.18, clearcoatRoughness: 0.4,
      alphaTest: 0.5, alphaToCoverage: true, transparent: false,
    });
    return { mat, aspect, geo: g };
  }
  const built = new Array(N);
  const get = (i) => (built[i] ||= buildFlavor(images[i]));

  const group = new THREE.Group(); scene.add(group);
  const spinner = new THREE.Group(); group.add(spinner);
  const front = new THREE.Mesh(geo, get(0).mat);
  const back = new THREE.Mesh(geo, get(0).mat); back.scale.z = -1; // espejo exacto: la silueta coincide con el frente
  spinner.add(front, back);

  // Sombra suave
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sctx = sc.getContext('2d'), gr = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(40,0,25,0.55)'); gr.addColorStop(1, 'rgba(40,0,25,0)');
  sctx.fillStyle = gr; sctx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  // Gotas de leche que orbitan
  const DROPS = 9;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }), DROPS);
  const dr = rng(42), dropData = Array.from({ length: DROPS }, () => ({ r: 0.48 + dr() * 0.26, a: dr() * Math.PI * 2, sp: (0.12 + dr() * 0.25) * (dr() > 0.5 ? 1 : -1), y: (dr() - 0.5) * 0.9, size: 0.011 + dr() * 0.02, ph: dr() * 6 }));
  scene.add(drops);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();

  let visW = 1, visH = 1, P;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z; visW = visH * camera.aspect;
    P = poses(visW, visH);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  let curTex = -1, sSm = rawS(), running = true, last = performance.now();
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) { last = performance.now(); requestAnimationFrame(frame); } });
  io.observe(stage);

  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const time = now / 1000;
    sSm = lerp(sSm, rawS(), 1 - Math.exp(-dt * 9));
    if (Math.abs(sSm - rawS()) < 0.0005) sSm = rawS();
    const st = stateAt(sSm);
    applyUI(st);

    ptr.x = lerp(ptr.x, ptr.tx, 1 - Math.exp(-dt * 4)); ptr.y = lerp(ptr.y, ptr.ty, 1 - Math.exp(-dt * 4));
    const pose = poseFor(st, P), sp = spinFor(st);
    if (sp.tex !== curTex) { curTex = sp.tex; const b = get(curTex); front.material = back.material = b.mat; front.geometry = back.geometry = b.geo; front.scale.x = back.scale.x = b.aspect; }
    const idle = RM ? 0 : 1;
    const bob = Math.sin(time * 1.5) * 0.035 * idle;
    group.position.set(pose.x, pose.y + bob * pose.s + sp.dip * pose.s * 0.5, 0);
    group.scale.setScalar(pose.s * (1 - sp.dip));
    spinner.rotation.y = (RM ? 0 : sp.rot) + Math.sin(time * 0.55) * 0.42 * idle + ptr.x * 0.45;
    spinner.rotation.x = Math.sin(time * 0.8) * 0.06 * idle + ptr.y * 0.18;
    spinner.rotation.z = Math.sin(time * 0.45) * 0.05 * idle;

    shadow.position.set(pose.x, pose.y - pose.s * 0.56, -0.2);
    const ss = pose.s * (1.0 - bob * 2.5) * (1 - sp.dip);
    shadow.scale.set(ss * 0.95, ss * 0.32, 1);
    shadow.material.opacity = 0.85 - bob * 6;

    dropData.forEach((d, i) => {
      const a = d.a + time * d.sp * idle;
      v3.set(pose.x + Math.cos(a) * d.r * pose.s * 0.95, pose.y + (d.y + Math.sin(time * 0.9 + d.ph) * 0.06) * pose.s, Math.sin(a) * d.r * pose.s * 0.6);
      s3.setScalar(d.size * pose.s * (st.from === 0 && st.to === 0 ? 1 : 0.6));
      m4.compose(v3, q4, s3); drops.setMatrixAt(i, m4);
    });
    drops.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  // Prepara los demás sabores poco a poco, sin bloquear
  let pre = 1;
  const later = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 60));
  const idleBuild = () => { if (pre < N) { get(pre++); later(idleBuild); } };
  setTimeout(idleBuild, 800);
  requestAnimationFrame(frame);
}

// ---------- Plan B sin WebGL: el mismo recorrido con CSS 3D ----------
function initFallback(srcs) {
  document.documentElement.classList.add('no-gl');
  const img = $('#fallbackImg'); let cur = -1, sSm = rawS(), last = performance.now();
  const loop = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    sSm = lerp(sSm, rawS(), 1 - Math.exp(-dt * 9));
    const st = stateAt(sSm); applyUI(st);
    const sp = spinFor(st), t = easeIO(st.t);
    if (sp.tex !== cur) { cur = sp.tex; img.src = srcs[cur]; img.alt = FLAVORS[cur].name; }
    const portrait = innerWidth / innerHeight < 0.9;
    const hp = portrait ? [0, 18, 0.62] : [22, 0, 1.05], sh = [0, 4, 1.1];
    const a = st.from === 0 ? hp : sh, b = st.to === 0 ? hp : sh;
    const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), s = lerp(a[2], b[2], t) * (1 - sp.dip);
    const tm = now / 1000, idle = RM ? 0 : 1;
    img.style.transform = `translate(calc(-50% + ${x}vw), calc(-50% + ${y + Math.sin(tm * 1.5) * idle}vh)) scale(${s}) perspective(900px) rotateY(${(RM ? 0 : sp.rot) * 57.3 + Math.sin(tm * 0.55) * 18 * idle}deg)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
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
  // Marquesina: acelera con la velocidad del scroll
  const mq = gsap.to('#marquee', { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
  if (!RM) ScrollTrigger.create({ onUpdate: (self) => { const v = Math.min(Math.abs(self.getVelocity()) / 400, 6); gsap.to(mq, { timeScale: 1 + v, duration: 0.2, overwrite: true }); gsap.to(mq, { timeScale: 1, duration: 1.2, delay: 0.2 }); } });
  if (RM) return;

  gsap.utils.toArray('.sec-head').forEach((el) => gsap.from(el.children, { y: 70, opacity: 0, rotate: -3, stagger: 0.12, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  ScrollTrigger.batch('.reveal-card', {
    start: 'top 90%',
    onEnter: (els) => gsap.from(els, { y: 120, opacity: 0, rotationX: -35, rotationZ: (i) => (i % 2 ? 4 : -4), transformPerspective: 900, stagger: 0.09, duration: 1.05, ease: 'power3.out', clearProps: 'transform,opacity' }),
  });
  gsap.from('.chips li', { scale: 0.4, opacity: 0, rotate: () => gsap.utils.random(-14, 14), stagger: 0.04, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: '.chips', start: 'top 88%' } });
  gsap.from('.script-title', { yPercent: -110, duration: 1.1, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: '.about', start: 'top 75%' } });
  gsap.utils.toArray('.row').forEach((row) => {
    gsap.from(row.querySelector('.splat svg'), { scale: 0, rotate: -120, duration: 1.1, ease: 'elastic.out(1,.55)', scrollTrigger: { trigger: row, start: 'top 82%' } });
    gsap.from(row.querySelector('.splat h3'), { scale: 0.3, opacity: 0, duration: 0.7, delay: 0.25, ease: 'back.out(2)', scrollTrigger: { trigger: row, start: 'top 82%' } });
    gsap.from(row.querySelector('p'), { x: row.classList.contains('rev') ? -80 : 80, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: row, start: 'top 82%' } });
    gsap.to(row.querySelector('.splat svg'), { rotate: 40, ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.love', { y: 80, opacity: 0, scale: 0.9, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.love', start: 'top 88%' } });
  gsap.fromTo('.ccard', { x: (i) => (i % 2 ? 120 : -120), opacity: 0, rotate: (i) => (i % 2 ? 3 : -3) }, { x: 0, opacity: 1, rotate: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', clearProps: 'transform,translate,rotate,opacity', scrollTrigger: { trigger: '.cards', start: 'top 85%' } });
  gsap.to('.waves-about', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
}

// Inclinación 3D de las tarjetas con el puntero
function initTilt() {
  if (RM || !matchMedia('(hover: hover)').matches) return;
  $$('.card').forEach((card) => {
    const inner = card.firstElementChild;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      inner.style.setProperty('--ry', `${x * 22}deg`); inner.style.setProperty('--rx', `${-y * 18}deg`);
    });
    card.addEventListener('pointerleave', () => { inner.style.setProperty('--ry', '0deg'); inner.style.setProperty('--rx', '0deg'); });
  });
}

// Navegación: enlaces internos, saltos a sabores y barra sólida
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
    if (id === 'inicio') { window.__lenis ? window.__lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }); return; }
    window.__lenis ? window.__lenis.scrollTo(el, { offset: -70 }) : el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  });
  const nav = $('#nav');
  const upd = () => nav.classList.toggle('solid', stage.getBoundingClientRect().bottom < 90);
  addEventListener('scroll', upd, { passive: true }); upd();
}

// ---------- Arranque ----------
(async function start() {
  buildContent();
  cacheUI();
  sizeStage(true);
  addEventListener('resize', () => sizeStage(false));
  initNav();
  applyUI(stateAt(rawS()));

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
  initTilt();
  $('#loader').classList.add('done');
  if (location.hash) { const m = /^#sabor-(\d+)$/.exec(location.hash); if (m) jumpTo(+m[1]); }
})();
