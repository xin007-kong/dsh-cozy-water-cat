# 🐱 dsh-cozy-water-cat

[简体中文](README.md) · [English](README_en.md)

**A cozy storybook cat wellness buddy plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).**

Traditional break timers interrupt you right in the middle of writing a prompt. **`dsh-cozy-water-cat`** listens to DeepSeek Harness's live session status (`useSessionStatus`) and **only pops up during natural AI thinking & tool-execution windows** — offering a glass of water with both paws, guiding a 20-20-20 far-gaze eye break with a pocket telescope, or doing a big ergonomic stretch. When the agent finishes, a gentle chime calls you right back.

![Live preview inside DeepSeek Harness](docs/preview-dsh-live.png)

---

## ✨ Features

- **⚡ Zero-Interruption Vibe Coding Rhythm**: Syncs with DSH live `running` state so hydration / eye-care / stretch prompts appear while the agent works, not while you type.
- **🐱 Two Swappable Storybook Cat Skins**: Switch anytime between **Mimi (Calico)** and **Mochi (Butter Cream)** — 12 custom transparent sprites total (`idle`, `offer_water`, `eye_care`, `stretch`, `happy`, `sleepy`).
- **🔭 20-20-20 Eye-Care Countdown Ring**: Gentle 20-second far-gaze timer with micro eye-health tips.
- **🌙 Late-Night Warm Paper Filter**: One-click low-blue-light warm tint for late-night sessions.
- **🧾 Thermal Wellness Receipt Printer**: Prints a shareable receipt summarizing your daily cups of water, eye breaks, stretches, and AI runs accompanied — with 1-click PNG export.
- **🪶 Lightweight & Privacy-First**: Self-contained ~245 KB client bundle (`shell.overlay`), click-through outside the pet, draggable anywhere, 100% local `localStorage` persistence.

![Dual skin 12-pose sprite showcase](docs/preview-sprites.png)

---

## 🚀 Installation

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

Open [`demo/index.html`](demo/index.html) directly in any browser to try the full interactive experience (including a simulated AI thinking trigger and standalone widget mode).

---

## 📄 License

[MIT](LICENSE)
