# dsh-cozy-water-cat (v0.2.0)

[简体中文](README.md) · [English](README_en.md)

**A Japanese-stationery-inspired storybook cat wellness companion for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).**

Traditional break timers interrupt you right in the middle of writing a prompt. **`dsh-cozy-water-cat`** listens to DeepSeek Harness's live session status (`useSessionStatus`) and **only pops up during natural AI thinking & tool-execution windows** — offering a glass of water with both paws, guiding a 20-20-20 far-gaze eye break, or doing a big ergonomic stretch. When the agent finishes, a gentle chime calls you right back.

![Live preview: Mimi tumbling after a rolling yarn ball with the 12-icon dock and cozy BGM active](docs/preview-bgm-yarn-live.png)

![Live preview: Mimi trotting up to perch right on top of DeepSeek Harness's chat composer box](docs/preview-perch-live.png)

![Live preview: Mimi rolling belly-up with pink paw pads, natural blinking, tail swishing, and sunlit watercolor window](docs/preview-roll-live.png)

![Live preview: Mimi sunbathing loaf pose with living sun halo, drifting clouds, and gliding birds inside DeepSeek Harness](docs/preview-sunbathe-live.png)

![Live preview: organic feathered watercolor scenery backdrop + 20-20-20 eye-care bubble inside DeepSeek Harness](docs/preview-scenery-live.png)

![Live preview: Japanese stationery receipt studio inside DeepSeek Harness](docs/preview-dsh-live.png)

---

## What's New in v0.2.0

- **Living Organic Watercolor Scenery + Sunbathing Loaf Pose (14 Transparent Sprites)**: A soft, borderless hand-painted watercolor vignette blooms behind your cat with **living ambient nature animations** — breathing sunlight halo, lazily drifting clouds, gentle gliding birds, floating petals, and twinkling night fireflies — softly fading in and out through a feathered radial mask. Plus brand-new cozy **Sunbathe** cat-loaf sprites for both Mimi and Mochi.
- **Zero System Emojis · Bespoke Stationery Line Icons**: Warm-walnut frosted dock and rice-paper popover cards with custom 1.65px warm-ink SVG line icons.
- **Evidence-Based Circadian Warm-Paper Eye Care (`6500K` / `5200K` / `4000K` / `2800K`)**:
  - Four optical presets (`6500K Standard`, `5200K Soft Paper`, `4000K Sunset Paper`, `2800K Amber Page`) with a 30%–100% intensity slider and automatic local-time circadian switching.
  - Grounded honestly in **AAO (American Academy of Ophthalmology)** & circadian `ipRGC` (460–480 nm) consensus: warmer color temperatures help protect evening melatonin signaling and reduce glare, while real digital eye strain relief still comes from 20-20-20 far-gaze breaks and active blinking.
- **4-Act Luminous Thermal Ink-Bloom & Washi Flutter Receipt Ritual**:
  - Warm amber printer-slot filament preheat → micro-stepped feed with synthesized Web Audio paper-fiber foley → staggered blur-to-crisp ink-bloom reveal → weightless 3D washi flutter settle, dynamic wellness stamp press, and diagonal pearl-gold sheen.
- **Personalized Art-Paper Receipt Studio**:
  - Built-in **4 fine-art stationery paper textures** (`Washi`, `Matcha`, `Sunset`, `Starlight` with automatic gold-on-indigo dark typography).
  - Supports **uploading your own AI-generated paper background**, 1-click copyable prompt, editable daily journal memo, and 2× Retina PNG export with paper texture + mascot baked in.
- **2 Seamless CC0 Looped BGMs + 12 Studio-Recorded CC0 Foley Cues (Curated via [vibe-motion/sound](https://github.com/vibe-motion/sound))**: Strictly filtered under **Freesound CC0 (Public Domain — free for personal, open-source, and commercial use with zero attribution required)** and bundled 100% inline:
  - **2 Cozy Looping Music Tracks** (1-click cycle via dock Music Note icon with 600ms fade-in and automatic volume ducking whenever foley plays): **Sunlit Piano** (`Home - Romantic Piano`, `fs:679165`) and **Starry Lo-Fi** (`70 BPM Rhodes Lo-Fi Loop`, `fs:852235`).
  - **12 Real Foley Recordings**: cute kitten meow, velvety 4-month-old kitten purr, soft calico trill, real cat paws scampering across wood (`patter`), soft yarn-ball bounce pop (`pop`), Ghibli fairy shimmer chime (`sparkle`), clean water droplet, handmade paper slide + traditional rubber stamp choreographed to the 4-act receipt ritual, serene ambient bell, morning songbird, and soft woodblock click — plus a 1-click mute toggle in the dock.
- **Screen-Space Adventures & Real DeepSeek Harness UI Interaction (Dock Paw Drawer)**: Your cat can actually leave the corner leaving tiny fading paw prints — trotting across the app to **boop the real sidebar "New Chat" button** with a golden ripple, **batting and chasing a rolling yarn ball across the floor into a 360° tumble-roll**, or **perching right on top of the DeepSeek chat composer rim** while purring as you type.
- **Alive Micro-Motion (30 Transparent Frames)**: Natural pixel-locked random eye blinking (with occasional double-blink), gentle tail swishing, joyful `walk` & `paw_tap` sprites, plus double-click **360° sideways belly-up tumble-roll (`roll`)** with floating hearts and pink paw pads for both **Mimi** and **Mochi** (100% local `localStorage`).

![Dual skin 12-pose sprite showcase](docs/preview-sprites.png)

---

## Installation

### DeepSeek Harness Web / CLI

```bash
dsh plugin --profile web add github:xin007-kong/dsh-cozy-water-cat
dsh web
```

### DeepSeek Harness Desktop (Windows PowerShell)

```powershell
$dsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
& $dsh plugin --profile desktop add github:xin007-kong/dsh-cozy-water-cat
```

Restart DeepSeek Harness Desktop after installation.

### Standalone Interactive Demo

Open [`demo/index.html`](demo/index.html) directly in any browser to try the full v0.2.0 experience without installing anything.

---

## License

[MIT](LICENSE)
