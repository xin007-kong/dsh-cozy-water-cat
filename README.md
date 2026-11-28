# dsh-cozy-water-cat · 端水健康萌猫（v0.2.0）

[简体中文](README.md) · [English](README_en.md)

**一只住在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 右下角的日式手账风健康萌猫插件。**

传统的番茄钟和久坐提醒总在你专注写 Prompt 时粗暴弹窗，让人顺手叉掉。**`dsh-cozy-water-cat`** 通过 DeepSeek Harness 原生会话状态接口（`useSessionStatus`）感知 Agent 运行节奏——**只在 AI 开始思考 / 跑工具的等待空窗期**，双手端出一杯温水、举起小望远镜带你做 20-20-20 护眼、或者伸个大懒腰叫你活动肩颈；AI 跑完任务那一刻，还会用一声轻柔风铃叫你回来。

![DeepSeek Harness 实测界面：Mimi 追毛线球 360° 翻滚 + 12 图标控制坞开启治愈配乐](docs/preview-bgm-yarn-live.png)

![DeepSeek Harness 实测界面：Mimi 跑去精准趴在聊天输入框上沿陪你写 Prompt](docs/preview-perch-live.png)

![DeepSeek Harness 实测界面：翻肚皮撒娇打滚 + 实时自然眨眼与甩尾巴 + 晴光窗台微景](docs/preview-roll-live.png)

![DeepSeek Harness 实测界面：窗边趴着晒太阳 + 太阳微晕与飘云飞鸟水彩微景](docs/preview-sunbathe-live.png)

![DeepSeek Harness 实测界面：不规则羽化水彩远山微景 + 20-20-20 护眼气泡 + 定制线性控制坞](docs/preview-scenery-live.png)

![DeepSeek Harness 实测界面：日式手账排版星图小票工坊](docs/preview-dsh-live.png)

---

## v0.2.0 审美与治愈体验升级

- **自然晕染的活水彩微景 +「趴着晒太阳」新姿态（共 14 帧透明精灵）**：小猫背后不再悬空，而是自然晕开一小片无固定边框的手绘水彩风景，**叠加呼吸太阳微晕、慢速飘过的云缕、优雅掠过的飞鸟剪影、飘落花瓣与月夜漫游萤火虫**，随姿态、色温与时段温柔切换（晴光窗台 / 远山草坡 / 杏桃晚霞 / 月夜萤火）；休息时 Mimi 与 Mochi 还会蜷起前爪眯眼「趴着晒太阳」。
- **零系统 Emoji，定制日式文具线性图标**：彻底替换生硬的彩色系统 Emoji，底部悬浮控制坞与米白宣纸卡片全部采用 1.65px 暖墨线稿图标与胡桃木磨砂质感。
- **有科学依据的节律暖纸护眼（6500K / 5200K / 4000K / 2800K）**：
  - 区分 **道林柔光 5200K（480nm 衰减约 10%）**、**日落暖纸 4000K（约 27%）** 与 **琥珀书页 2800K（约 48%）**，支持 **30%–100% 柔光强度滑块** 与 **按当地时间自动切换色温**。
  - 遵循 **AAO（美国眼科学会）** 与昼夜节律共识，如实标注：**降色温主要保护夜间 ipRGC（460–480 nm）生物钟与缓解眩光；真正缓解视疲劳仍需配合 20-20-20 远眺与主动眨眼**。
- **四幕式“墨韵显影 + 和纸轻落”出纸仪式**：
  - 摒弃生硬的匀速下拉：出纸口暖琥珀灯丝呼吸预热 → 纸张伴随 Web Audio 合成的轻柔纸纤维沙沙声步进吐纸 → 逐行墨迹由微晕渐清（Ink-Bloom）→ 纸面微倾轻落 + 陶瓷感印章落印 + 珍珠金流光扫过。
- **个性化小票纸纹工坊（内置 4 套艺术纸底 + AI 生图自定义上传）**：
  - 内置 **和纸（押花）**、**抹茶（雾绿水彩）**、**晚霞（杏桃柔云）**、**星图（深靛烫金）** 4 款无字高可读艺术纸底，深色星图自动切换象牙金墨与白色条码。
  - 支持 **一键复制生图 Prompt**、**上传你用 AI 生成的专属底纸**、填写今日一句手账小记，并一键导出 2× 高清 PNG（完整烘焙底纸纹理、猫猫插画、印章与条码）。
- **全屏自由跑动 & 真实软件 UI 互动（底栏「猫爪」玩耍抽屉）**：小猫不再局限在右下角——点一下就能让它留下一串小爪印**小跑去侧栏真实拍下「新会话」按钮**、在屏幕地上**伸爪拍毛线球并追球 360° 翻滚**、或者**跳到 DeepSeek 聊天输入框正上沿趴着晃尾巴陪你打字**（点击即回角落）。
- **双绘本萌猫 30 帧活体微动 + 2 首无缝循环 CC0 配乐 + 12 路真实 CC0 治愈拟音**：内置 **奶橘三花 Mimi** 与 **奶油团子 Mochi** 各 10 大动作（含小跑 `walk`、抬爪轻戳 `paw_tap`、趴着晒太阳 `sunbathe` 与 360° 翻肚皮打滚 `roll`），搭配**像素级零抖动自然眨眼（含偶尔连眨）**与**柔和甩尾巴微帧**；通过 [vibe-motion/sound](https://github.com/vibe-motion/sound) 严格按 **Freesound CC0（公共领域，免费免署名可商用）** 亲耳听选 **2 首无缝循环治愈配乐**（`晴光钢琴` `fs:679165` 与 `深夜 Lo-Fi` `fs:852235`，600ms 柔滑淡入并在任意音效触发时自动避让压低音量）以及 **12 条真实录音拟音**（小奶猫喵叫、4 个月小奶猫轻呼噜、三花猫轻哼、真实木地板猫爪哒哒小跑、毛线球软弹啵声、吉卜力星光闪烁、清润水滴、手工纸张滑出、传统木印章盖印、空灵柔钟、林间清脆鸟鸣、温润木质轻敲），全部内联打包离线可用，100% 本地 `localStorage` 持久化。

![双皮肤 12 帧透明精灵](docs/preview-sprites.png)

---

## 安装方式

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

### 方式 3：零安装体验独立网页版

直接用浏览器打开仓库里的 [`demo/index.html`](demo/index.html)，支持模拟 AI 思考触发、双皮肤切换、四档科学色温暖纸、四幕式墨韵小票工坊与极简桌面挂件模式。

### 卸载

```bash
dsh plugin --profile desktop remove dsh-cozy-water-cat
# 或 web profile:
dsh plugin --profile web remove dsh-cozy-water-cat
```

---

## 交互说明

| 控制坞图标 | 功能 |
|---|---|
| 猫猫轮廓 | 一键切换 **奶橘三花 Mimi** ↔ **奶油团子 Mochi** |
| 山景 | 轮换背景水彩微景（自动 / 晴光窗台 / 远山草坡 / 杏桃晚霞 / 月夜萤火 / 隐藏） |
| 猫爪 | 打开「和猫猫一起玩」抽屉（跑去点「新会话」/ 拍毛线球追球打滚 / 趴输入框上沿 / 360° 翻肚皮打滚） |
| 水杯 | 触发双手端水提醒，点「喝完啦」触发干杯跳并记录喝水 +1 |
| 眼睛 | 触发望远镜 20-20-20 护眼 20 秒呼吸倒计时环 |
| 舒展人形 | 触发伸懒腰肩颈放松提醒 |
| 太阳 | 切换「趴着晒太阳」猫猫面包卷姿态（叠加流动太阳、飘云与飞鸟） |
| 新月台灯 | 打开科学暖纸护眼抽屉（4 档开尔文色温 + 强度滑块 + 昼夜自动切换） |
| 节律波形 | 武装「下次 AI 一开始思考/跑工具，1.5 秒后立刻自动提醒」 |
| 小票 | 打开小票纸纹工坊（四幕式墨韵吐纸 + 4 款艺术纸底 + 自定义 AI 底纸 + 导出高清 PNG） |
| 音符 | 一键轮换治愈背景配乐（**关闭 → 晴光钢琴 → 深夜 Lo-Fi → 关闭**，播放拟音时自动柔滑避让音量） |
| 扬声器 | 一键开关全部音效与背景配乐 |

- **单击小猫**：展开 / 收起对话气泡
- **按住拖动小猫**：自由摆放到屏幕任意角落（自动记住位置）

---

## 本地开发与自定义皮肤 / 底纸

- 替换 `assets/sprites/calico/` 或 `assets/sprites/cream/` 下的 6 张透明 PNG（`idle`、`offer_water`、`eye_care`、`stretch`、`happy`、`sleepy`）
- 或替换 `assets/papers/` 下的 4 张 3:4 艺术纸纹（`washi.jpg`、`matcha.jpg`、`sunset.jpg`、`starlight.jpg`）
- 然后重新打包：

```bash
node scripts/build.mjs
```

---

## License

[MIT](LICENSE)
