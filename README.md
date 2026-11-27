# 🐱 dsh-cozy-water-cat · 端水健康萌猫

[简体中文](README.md) · [English](README_en.md)

**一只住在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 右下角的温暖奶油绘本风健康萌猫插件。**

传统的番茄钟和久坐提醒总在你专注写 Prompt 时粗暴弹窗，让人顺手叉掉。**`dsh-cozy-water-cat`** 通过 DeepSeek Harness 原生会话状态接口（`useSessionStatus`）感知 Agent 运行节奏——**只在 AI 开始思考 / 跑工具的等待空窗期**，屁颠屁颠双手端出一杯温水、举起小望远镜带你做 20-20-20 护眼、或者伸个大懒腰叫你活动肩颈；AI 跑完任务那一刻，还会用一声轻柔风铃叫你回来。

![DeepSeek Harness 实测界面](docs/preview-dsh-live.png)

---

## ✨ 特性亮点

- **⚡ 顺应 Vibe Coding 节奏，零打断心流**：实时监听 DSH 会话运行态（`running`），不在打字时弹窗；趁 AI 忙着的 20 秒自然触发提醒，跑完轻柔响铃叫回。
- **🐱 双绘本萌猫皮肤一键热切**：内置 **奶橘三花 Mimi** 与 **奶油团子 Mochi**，各含 6 套透明姿态（安静陪跑 / 双手端水 / 望远镜护眼 / 伸大懒腰 / 干杯庆祝 / 深夜抱枕）。
- **🔭 20-20-20 护眼倒计时环 + 循证微科普**：内置 20 秒呼吸远眺进度环与眼科小贴士。
- **🌙 深夜暖纸低蓝光滤镜**：熬夜写代码时小猫抱枕头提醒，一键为整个界面罩上柔和暖纸护眼层。
- **🧾 每日热敏健康小票打印机**：记录今日喝水杯数、护眼次数、伸懒腰次数与陪跑 AI 轮次，支持热敏吐纸动效与一键导出高清 PNG 分享图。
- **🪶 极轻、零依赖、可自由拖拽**：12 张透明 WebP 全量内联打包（~245 KB），点击穿透不遮挡聊天区，位置与今日记录本地持久化保存在浏览器 `localStorage`，不上传任何隐私数据。

![双皮肤 12 帧透明精灵](docs/preview-sprites.png)

---

## 🚀 安装方式

### 方式 1：DeepSeek Harness 桌面版（Desktop）

在终端运行（Windows PowerShell）：

```powershell
$dsh = "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"
& $dsh plugin --profile desktop add github:xin007-kong/dsh-cozy-water-cat
```

安装完成后重启 DeepSeek Harness 桌面版，右下角即可看到端水小猫。

### 方式 2：DeepSeek Harness CLI / Web 版

```bash
dsh plugin --profile web add github:xin007-kong/dsh-cozy-water-cat
dsh web
```

### 方式 3：零安装体验独立网页挂件

直接用浏览器打开仓库里的 [`demo/index.html`](demo/index.html)，支持模拟 AI 思考触发、双皮肤切换、暖纸护眼滤镜、极简桌面挂件模式与小票导出。

### 卸载

```bash
dsh plugin --profile desktop remove dsh-cozy-water-cat
# 或 web profile:
dsh plugin --profile web remove dsh-cozy-water-cat
```

---

## 🎮 使用说明

| 按钮 | 功能 |
|---|---|
| `🐱` / `☁️` | 一键切换 **奶橘三花 Mimi** ↔ **奶油团子 Mochi** |
| `💧` | 触发双手端水提醒，点「喝完啦」触发干杯跳并记录喝水 +1 |
| `🔭` | 触发望远镜 20-20-20 护眼倒计时圆环 |
| `🙆` | 触发伸懒腰肩颈放松提醒 |
| `🌙` | 开关全屏暖纸低蓝光护眼滤镜 |
| `⚡` | 武装「下次 AI 一开始思考/跑工具，1.5 秒后立刻提醒」 |
| `🧾` | 打印今日热敏健康小票并保存高清 PNG |

- **单击小猫**：展开 / 收起对话气泡
- **按住拖动小猫**：自由摆放到屏幕任意角落（自动记住位置）

---

## 🛠️ 本地开发与自定义萌物皮肤

只需要替换 `assets/sprites/calico/` 或 `assets/sprites/cream/` 下对应的 6 张透明 PNG（`idle`、`offer_water`、`eye_care`、`stretch`、`happy`、`sleepy`），再运行重新打包即可：

```bash
node scripts/build.mjs
```

---

## 📄 License

[MIT](LICENSE)
