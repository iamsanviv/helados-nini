// Capturas del visor 3D (assets/visor.html) desde varios ángulos + hoja de contacto, para revisar a ojo.
// Usa el Chromium y Playwright ya instalados, con WebGL por software.
//
// Uso: node vistas.js "<url del visor con ?tex=...&mask=...>" <carpeta_salida> [vistas]
//   vistas: lista de rx:ry en grados (por defecto frente, lados, arriba, abajo y tres cuartos)
//   El visor debe servirse por http (p. ej. `python3 -m http.server` en la carpeta que lo contiene).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const [url, out = 'vistas', lista = '0:0,0:60,0:-60,0:90,-55:0,55:0,-25:35'] = process.argv.slice(2);
if (!url) { console.error('uso: node vistas.js "<url visor>" <salida> [rx:ry,...]'); process.exit(1); }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 600, height: 700 } }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const files = [];
  for (const v of lista.split(',')) {
    const [rx, ry] = v.split(':').map(Number);
    const u = new URL(url); u.searchParams.set('rx', rx); u.searchParams.set('ry', ry);
    await p.goto(u.toString(), { waitUntil: 'networkidle' });
    await p.waitForFunction(() => document.body.dataset.listo, null, { timeout: 120000 });
    if (await p.evaluate(() => document.body.dataset.listo) === 'error') { console.error(await p.textContent('#info')); break; }
    await p.waitForTimeout(500);
    const f = path.join(out, `v_${rx}_${ry}.png`.replace(/-/g, 'm')); await p.screenshot({ path: f }); files.push(f);
  }
  await b.close();
  if (files.length) execFileSync('python3', ['-c', `
import sys
from PIL import Image
fs=sys.argv[1:]; ims=[Image.open(f).convert('RGB').resize((300,350)) for f in fs]; cols=4; rows=(len(ims)+cols-1)//cols
c=Image.new('RGB',(cols*306,rows*356),'white')
for k,i in enumerate(ims): c.paste(i,((k%cols)*306,(k//cols)*356))
c.save('${path.join(out, 'hoja.png')}')`, ...files]);
  console.log('listo:', path.join(out, 'hoja.png'), '| errores:', errs.length ? errs : 'ninguno');
})();
