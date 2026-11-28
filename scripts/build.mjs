import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')
const SPRITES_ROOT = join(REPO_ROOT, 'assets', 'sprites')
const PAPERS_ROOT = join(REPO_ROOT, 'assets', 'papers')
const SCENES_ROOT = join(REPO_ROOT, 'assets', 'scenes')
const SFX_ROOT = join(REPO_ROOT, 'assets', 'sfx')
const OUT_DIR = join(REPO_ROOT, 'lib')

mkdirSync(OUT_DIR, { recursive: true })

const pyCode = `
import base64, io, json
from pathlib import Path
from PIL import Image

sprites_root = Path(${JSON.stringify(SPRITES_ROOT)})
papers_root = Path(${JSON.stringify(PAPERS_ROOT)})
scenes_root = Path(${JSON.stringify(SCENES_ROOT)})
sfx_root = Path(${JSON.stringify(SFX_ROOT)})

skins = ['calico', 'cream']
poses = [
    'idle', 'idle_blink', 'idle_wag',
    'sunbathe', 'sunbathe_wag',
    'offer_water', 'offer_water_blink', 'offer_water_wag',
    'eye_care', 'stretch', 'happy', 'sleepy', 'roll',
    'walk', 'paw_tap'
]
sprites = {}
for s in skins:
    sprites[s] = {}
    for p in poses:
        im = Image.open(sprites_root / s / f'{p}.png').convert('RGBA')
        im = im.resize((280, 280), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format='WEBP', quality=86, method=6)
        b64 = base64.b64encode(buf.getvalue()).decode('ascii')
        sprites[s][p] = 'data:image/webp;base64,' + b64

papers = {}
for name in ['washi', 'matcha', 'sunset', 'starlight']:
    im = Image.open(papers_root / f'{name}.jpg').convert('RGB')
    im = im.resize((420, 560), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format='WEBP', quality=82, method=6)
    b64 = base64.b64encode(buf.getvalue()).decode('ascii')
    papers[name] = 'data:image/webp;base64,' + b64

scenes = {}
for name in ['sunlit_window', 'meadow_breeze', 'apricot_dusk', 'starry_firefly']:
    im = Image.open(scenes_root / f'{name}.png').convert('RGBA')
    im = im.resize((320, 269), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format='WEBP', quality=82, method=6)
    b64 = base64.b64encode(buf.getvalue()).decode('ascii')
    scenes[name] = 'data:image/webp;base64,' + b64

sfx = {}
for name in ['water', 'paper', 'stamp', 'chime', 'bird', 'cat', 'meow', 'purr', 'click', 'sparkle', 'pop', 'patter', 'bgm_piano', 'bgm_lofi']:
    raw = (sfx_root / f'{name}.mp3').read_bytes()
    sfx[name] = 'data:audio/mpeg;base64,' + base64.b64encode(raw).decode('ascii')

print(json.dumps({'sprites': sprites, 'papers': papers, 'scenes': scenes, 'sfx': sfx}))
`

const payload = JSON.parse(
  execFileSync(
    'uv',
    ['run', '--with', 'pillow', 'python', '-c', pyCode],
    { encoding: 'utf8', maxBuffer: 30 * 1024 * 1024 }
  ).trim()
)

const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'))
const srcBody = readFileSync(join(REPO_ROOT, 'src', 'client-app.js'), 'utf8')
const filled = srcBody
  .replace('__SPRITES__', JSON.stringify(payload.sprites))
  .replace('__PAPERS__', JSON.stringify(payload.papers))
  .replace('__SCENES__', JSON.stringify(payload.scenes))
  .replace('__SFX__', JSON.stringify(payload.sfx))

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
