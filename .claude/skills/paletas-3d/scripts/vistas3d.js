// Fotos del escenario 3D para revisar a ojo: cada sabor de frente y girado (lado, arriba, abajo).
// Usa el Chromium y Playwright ya instalados, con WebGL por software (swiftshader).
//
// Uso: node vistas3d.js <url> <carpeta_salida> [sabores=1,2,...,12] [escritorio|movil] [vistas=frente,lado,arriba,abajo]
//   Sabor 0 = portada. Las vistas giran el helado arrastrándolo como lo haría la persona.
//   Al final arma una hoja de contacto <salida>/hoja.png (necesita Python con Pillow).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const [url = 'http://localhost:8765/', out = 'vistas', flv = '1,2,3,4,5,6,7,8,9,10,11,12', modo = 'escritorio', vis = 'frente,lado,arriba,abajo'] = process.argv.slice(2);
const DRAG = { frente: [0, 0], lado: [240, 0], arriba: [60, -170], abajo: [-80, 170], diagonal: [200, 40] };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const movil = modo === 'movil';
  const ctx = await b.newContext(movil ? { viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForSelector('#loader.done', { timeout: 90000, state: 'attached' }); await p.waitForTimeout(1500);
  const cdp = movil ? await ctx.newCDPSession(p) : null;
  const files = [];
  for (const i of flv.split(',').map(Number)) {
    await p.evaluate((i) => { const seg = innerHeight * 0.85; window.__lenis.scrollTo(i === 0 ? 0 : (i + 0.2475) * seg, { immediate: true, force: true }); }, i);
    await p.waitForTimeout(2300);
    for (const v of vis.split(',')) {
      const [dx, dy] = DRAG[v] || [0, 0];
      const g = await p.evaluate(() => { const r = document.getElementById('grab').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      if (dx || dy) {
        if (movil) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: g.x, y: g.y }] });
          for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: g.x + (dx * k) / 8, y: g.y - (dy * k) / 8 }] }); await p.waitForTimeout(16); }
        } else { await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x + dx, g.y - dy, { steps: 8 }); }
        await p.waitForTimeout(150);
      }
      const clip = movil ? { x: 0, y: 300, width: 430, height: 520 } : { x: 600, y: 100, width: 680, height: 740 };
      const f = path.join(out, `s${String(i).padStart(2, '0')}_${v}.png`);
      await p.screenshot({ path: f, clip }); files.push(f);
      if (dx || dy) { if (movil) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await p.mouse.up(); await p.waitForTimeout(2600); }
    }
  }
  await b.close();
  const cols = vis.split(',').length;
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
fs=sys.argv[2:]; cols=int(sys.argv[1]); ims=[Image.open(f).convert('RGB') for f in fs]
w=300; h=int(ims[0].height*w/ims[0].width); rows=(len(ims)+cols-1)//cols
c=Image.new('RGB',(cols*(w+6),rows*(h+6)),'white')
for k,i in enumerate(ims): c.paste(i.resize((w,h)),((k%cols)*(w+6),(k//cols)*(h+6)))
c.save('${path.join(out, 'hoja.png')}')`, String(cols), ...files]);
  console.log('listo:', path.join(out, 'hoja.png'), '| errores de la página:', errs.length ? errs : 'ninguno');
})();
