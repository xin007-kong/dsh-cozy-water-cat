import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')
const SPRITES_ROOT = join(REPO_ROOT, 'assets', 'sprites')
const OUT_DIR = join(REPO_ROOT, 'lib')

mkdirSync(OUT_DIR, { recursive: true })

const pyCode = `
import base64, io, json
from pathlib import Path
from PIL import Image

root = Path(${JSON.stringify(SPRITES_ROOT)})
skins = ['calico', 'cream']
poses = ['idle', 'offer_water', 'eye_care', 'stretch', 'happy', 'sleepy']
out = {}
for s in skins:
    out[s] = {}
    for p in poses:
        im = Image.open(root / s / f'{p}.png').convert('RGBA')
        im = im.resize((280, 280), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format='WEBP', quality=86, method=6)
        b64 = base64.b64encode(buf.getvalue()).decode('ascii')
        out[s][p] = 'data:image/webp;base64,' + b64
print(json.dumps(out))
`

const spritesJson = execFileSync(
  'uv',
  ['run', '--with', 'pillow', 'python', '-c', pyCode],
  { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
).trim()

const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'))
const srcBody = readFileSync(join(REPO_ROOT, 'src', 'client-app.js'), 'utf8')
const filled = srcBody.replace('__SPRITES__', spritesJson)

const clientBundle = [
  `/** ${pkg.name} v${pkg.version} — DeepSeek Harness Browser Client Bundle */`,
  `window.__ModuleLoader__.load({ id: ${JSON.stringify(pkg.name)}, factory: (require) => {`,
  `var module = { exports: {} }; var exports = module.exports;`,
  filled,
  `return module.exports; } });`,
  '',
].join('\n')

const clientOutPath = join(OUT_DIR, 'client.js')
writeFileSync(clientOutPath, clientBundle, 'utf8')

execFileSync(process.execPath, ['--check', join(OUT_DIR, 'index.js')], { stdio: 'inherit' })
execFileSync(process.execPath, ['--check', clientOutPath], { stdio: 'inherit' })

console.log(`Built ${clientOutPath} (${(Buffer.byteLength(clientBundle, 'utf8') / 1024).toFixed(1)} KB)`)
