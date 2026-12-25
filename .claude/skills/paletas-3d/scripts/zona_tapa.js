// Corre el mismo volumen 3D del sitio (js/volume.js) sobre las siluetas y guarda, por sabor:
//   <slug>.zona.png  → todo lo que queda del lado del palito (para pintar el palito con texturas.py palito)
//   <slug>.tapa.png  → franja que se toma como tapa (para revisar la detección)
// y una línea con la placa: x, y, giro, ancho, alto, fondo (unidades del modelo; alto de la foto = 1).
//
// Uso: node zona_tapa.js <repo> <carpeta_salida> [slug ...]
// Necesita Python con Pillow (lee y escribe los PNG).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [repo, out, ...pick] = process.argv.slice(2);
if (!repo || !out) { console.error('uso: node zona_tapa.js <repo> <salida> [slug ...]'); process.exit(1); }
global.self = global; require(path.resolve(repo, 'js/volume.js'));
fs.mkdirSync(out, { recursive: true });
const dir = path.resolve(repo, 'assets/img/helados/3d');
const slugs = pick.length ? pick : fs.readdirSync(dir).filter((f) => f.endsWith('-m.png')).map((f) => f.slice(0, -6));
const py = (code, ...args) => execFileSync('python3', ['-c', code, ...args]);
for (const s of slugs) {
  const raw = path.join(out, `${s}.raw`);
  const dims = py("import sys;from PIL import Image;m=Image.open(sys.argv[1]).convert('L');open(sys.argv[2],'wb').write(m.tobytes());print(m.size[0],m.size[1])", path.join(dir, `${s}-m.png`), raw).toString().trim().split(' ').map(Number);
  const [W, H] = dims, m = new Uint8Array(fs.readFileSync(raw));
  const r = self.NiniVolume.build(m, W, H, 144, true);
  const save = (arr, name) => {
    const f = path.join(out, `${s}.${name}.raw`);
    fs.writeFileSync(f, Buffer.from(Array.from(arr, (v) => (v > 0.5 ? 255 : 0))));
    py("import sys;from PIL import Image;W,H=int(sys.argv[3]),int(sys.argv[4]);Image.frombytes('L',(W,H),open(sys.argv[1],'rb').read()).save(sys.argv[2])", f, path.join(out, `${s}.${name}.png`), String(W), String(H));
    fs.unlinkSync(f);
  };
  if (r.zone) save(r.zone, 'zona');
  save(r.Lw, 'tapa');
  fs.unlinkSync(raw);
  console.log(s.padEnd(22), r.lid ? r.lid.map((v) => v.toFixed(3)).join('  ') : 'SIN TAPA DETECTADA');
}
