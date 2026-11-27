'use strict'

const React = require('react')
const h = React.createElement
const { useState, useEffect, useRef, useCallback } = React

const PLUGIN_ID = 'dsh-cozy-water-cat'
const STYLE_ID = 'dsh-cozy-water-cat-styles'
const STORAGE_KEY_PREFS = 'dsh-cozy-water-cat:prefs:v1'

// Replaced at build time by scripts/build.mjs with 12 compact 280x280 transparent WebP data URIs
const SPRITES = __SPRITES__

const SKINS = {
  calico: { id: 'calico', name: 'Mimi (奶橘三花)', short: 'Mimi' },
  cream: { id: 'cream', name: 'Mochi (奶油团子)', short: 'Mochi' },
}

const POSE_COPY = {
  idle: {
    tag: '🐾 安静陪跑中',
    tagClass: '',
    text: '我在这儿安静陪你写代码，等你让 AI 跑任务时，我再趁空窗期端水过来~',
    science: '零打断模式：绝不在你打字时弹窗。开启「⚡」后下次 AI 一思考就会自动端水/护眼。',
    cta: '摸摸头 🐾',
  },
  offer_water: {
    tag: '💧 趁 AI 忙先喝口水',
    tagClass: 'water',
    text: '趁 DeepSeek 还在跑代码，先喝两口温水吧！我双手捧好递给你啦~',
    science: '小贴士：连续盯屏 45 分钟不补水，专注力和眼表泪膜都会一起掉线哦。',
    cta: '喝完啦 💧',
  },
  eye_care: {
    tag: '🔭 20-20-20 护眼时刻',
    tagClass: 'eye',
    text: '先别盯着流式输出啦！跟我望向 6 米外远方 20 秒，AI 跑完我会轻柔响铃叫你。',
    science: '眼科微科普：盯屏时眨眼会从 20 次/分降到 5 次/分，远眺 20 秒能让睫状肌真正松弛。',
    cta: '护眼完成 ✨',
  },
  stretch: {
    tag: '🙆 久坐伸个大懒腰',
    tagClass: '',
    text: '已经连续 Vibe Coding 很久啦！双臂举高跟本喵一起伸 10 秒大懒腰~',
    science: '肩颈提醒：低头前倾 30° 时颈椎承重近 18 公斤，抬头慢转两圈立刻松一大截。',
    cta: '伸完舒服多了 🙆',
  },
  happy: {
    tag: '🎉 太棒啦！干杯庆祝',
    tagClass: 'water',
    text: '耶！！为你照顾好自己干杯！身体和代码一样，长期在线才最酷~',
    science: '已记入今日健康账本，随时可以点 🧾 吐一张今日健康小票。',
    cta: '收起气泡',
  },
  sleepy: {
    tag: '🌙 深夜护肝小警报',
    tagClass: 'sleep',
    text: '已经很晚啦，本喵抱好小枕头都要困了…先罩一层暖纸护眼柔光，早点收尾休息吧？',
    science: '深夜强蓝光会延迟褪黑素分泌，暖纸滤镜可降低屏幕刺激。',
    cta: '开启暖纸护眼 🌙',
  },
}

const CSS_TEXT = `
.cwc-root {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9500;
  font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, -apple-system, sans-serif;
}
.cwc-night-tint {
  position: fixed;
  inset: 0;
  background: rgba(255, 174, 82, 0.11);
  mix-blend-mode: multiply;
  pointer-events: none;
  z-index: 9490;
  transition: opacity 0.45s ease;
}
@media (prefers-color-scheme: dark) {
  .cwc-night-tint {
    background: rgba(255, 168, 76, 0.09);
    mix-blend-mode: screen;
  }
}
.cwc-anchor {
  position: fixed;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  user-select: none;
  touch-action: none;
  z-index: 9510;
}
.cwc-bubble {
  width: 278px;
  background: #fffbf4;
  color: #36271d;
  border: 2px solid #5c4333;
  border-radius: 16px;
  padding: 12px 14px;
  margin-bottom: 8px;
  box-shadow: 0 12px 32px rgba(15, 10, 6, 0.34);
  position: relative;
  animation: cwcPop 0.28s cubic-bezier(0.22, 1.35, 0.36, 1);
}
.cwc-bubble::after {
  content: "";
  position: absolute;
  bottom: -8px;
  right: 54px;
  width: 12px;
  height: 12px;
  background: #fffbf4;
  border-right: 2px solid #5c4333;
  border-bottom: 2px solid #5c4333;
  transform: rotate(45deg);
}
@keyframes cwcPop {
  0% { opacity: 0; transform: translateY(8px) scale(0.93); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.cwc-bhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.cwc-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f4e4d3;
  color: #9e5328;
}
.cwc-tag.water { background: #dff2fc; color: #196e9b; }
.cwc-tag.eye { background: #e3f5e6; color: #266c36; }
.cwc-tag.sleep { background: #f3e8ff; color: #6738a3; }
.cwc-close {
  border: none;
  background: transparent;
  color: #8c7767;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  padding: 2px 5px;
  border-radius: 6px;
}
.cwc-close:hover { background: #f2e8dc; color: #36271d; }
.cwc-text {
  font-size: 13px;
  line-height: 1.52;
  font-weight: 600;
  color: #36271d;
}
.cwc-science {
  margin-top: 6px;
  font-size: 11px;
  line-height: 1.48;
  color: #7c6758;
  background: #f6efe4;
  padding: 6px 8px;
  border-radius: 8px;
}
.cwc-eye-row {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.cwc-ring {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.cwc-ring-in {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #fffbf4;
  display: grid;
  place-items: center;
  font-family: ui-monospace, SFMono-Regular, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #266c36;
}
.cwc-eye-cue {
  font-size: 11.5px;
  line-height: 1.4;
  color: #2f5e39;
}
.cwc-cta-row {
  display: flex;
  gap: 7px;
  margin-top: 9px;
}
.cwc-cta-main {
  flex: 1;
  border: none;
  border-radius: 9px;
  background: #523b2c;
  color: #fff9f0;
  padding: 7px 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.cwc-cta-main:hover { background: #3e2b1f; }
.cwc-cta-sub {
  border: 1px solid #d9cbbd;
  background: transparent;
  color: #7c6758;
  border-radius: 9px;
  padding: 7px 9px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.cwc-cta-sub:hover { background: #f2e8dc; }
.cwc-stage {
  position: relative;
  width: 136px;
  height: 136px;
  display: grid;
  place-items: center;
  cursor: grab;
}
.cwc-stage:active { cursor: grabbing; }
.cwc-cat-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.26));
  transform-origin: bottom center;
  will-change: transform;
}
.cwc-pose-idle .cwc-cat-img { animation: cwcBreathe 3.4s ease-in-out infinite; }
.cwc-pose-offer_water .cwc-cat-img { animation: cwcNudge 2.1s ease-in-out infinite; }
.cwc-pose-eye_care .cwc-cat-img { animation: cwcPeer 3.2s ease-in-out infinite; }
.cwc-pose-stretch .cwc-cat-img { animation: cwcStretch 2.4s ease-in-out infinite; }
.cwc-pose-happy .cwc-cat-img { animation: cwcHop 0.72s cubic-bezier(0.28, 0.84, 0.42, 1) infinite; }
.cwc-pose-sleepy .cwc-cat-img { animation: cwcSleepy 3.8s ease-in-out infinite; }
@keyframes cwcBreathe {
  0%, 100% { transform: scaleY(1) translateY(0); }
  50% { transform: scaleY(1.025) scaleX(0.988) translateY(-2px); }
}
@keyframes cwcNudge {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  45% { transform: translateY(-5px) rotate(-2deg) scale(1.02); }
  75% { transform: translateY(-2px) rotate(1.5deg); }
}
@keyframes cwcPeer {
  0%, 100% { transform: rotate(0deg) translateY(0); }
  50% { transform: rotate(2.5deg) translateY(-3px); }
}
@keyframes cwcStretch {
  0%, 100% { transform: scaleY(1) rotate(0deg); }
  45% { transform: scaleY(1.055) scaleX(0.96) rotate(-2deg) translateY(-4px); }
  80% { transform: scaleY(1.02) rotate(2deg); }
}
@keyframes cwcHop {
  0%, 100% { transform: translateY(0) scale(1); }
  40% { transform: translateY(-11px) scale(1.04, 0.97); }
  70% { transform: translateY(0) scale(1.03, 0.95); }
}
@keyframes cwcSleepy {
  0%, 100% { transform: rotate(-1.5deg) translateY(0); }
  50% { transform: rotate(1.8deg) translateY(2px); }
}
.cwc-status-dot {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(28, 24, 22, 0.84);
  color: #f6e7d8;
  border: 1px solid rgba(224, 139, 92, 0.45);
  box-shadow: 0 3px 10px rgba(0,0,0,0.25);
  pointer-events: none;
}
.cwc-dock {
  display: flex;
  align-items: center;
  gap: 3px;
  margin-top: 2px;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(28, 24, 22, 0.9);
  border: 1px solid rgba(255, 232, 210, 0.16);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.32);
  opacity: 0.25;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.cwc-anchor:hover .cwc-dock,
.cwc-anchor.cwc-expanded .cwc-dock {
  opacity: 1;
}
.cwc-dbtn {
  border: none;
  background: transparent;
  color: #d9cfc4;
  font-size: 12px;
  padding: 4px 6px;
  border-radius: 999px;
  cursor: pointer;
  line-height: 1;
}
.cwc-dbtn:hover { background: rgba(224, 139, 92, 0.22); color: #fff; }
.cwc-dbtn.active { background: #e08b5c; color: #1d140f; font-weight: 700; }
.cwc-modal-mask {
  position: fixed;
  inset: 0;
  pointer-events: auto;
  background: rgba(12, 10, 8, 0.68);
  backdrop-filter: blur(5px);
  display: grid;
  place-items: center;
  z-index: 9600;
}
.cwc-printer-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.cwc-printer-slot {
  width: 332px;
  height: 14px;
  background: #2b2521;
  border-radius: 999px;
  border: 2px solid #4a4039;
  box-shadow: inset 0 4px 8px rgba(0,0,0,0.7);
  z-index: 2;
}
.cwc-rcpt-clip {
  width: 306px;
  overflow: hidden;
  margin-top: -7px;
  padding-top: 7px;
}
.cwc-rcpt-paper {
  background: #faf6ed;
  color: #26201a;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  padding: 20px 20px 24px;
  box-shadow: 0 18px 42px rgba(0,0,0,0.45);
  animation: cwcFeed 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  clip-path: polygon(
    0 0, 100% 0, 100% calc(100% - 9px),
    96% 100%, 92% calc(100% - 7px), 88% 100%, 84% calc(100% - 7px),
    80% 100%, 76% calc(100% - 7px), 72% 100%, 68% calc(100% - 7px),
    64% 100%, 60% calc(100% - 7px), 56% 100%, 52% calc(100% - 7px),
    48% 100%, 44% calc(100% - 7px), 40% 100%, 36% calc(100% - 7px),
    32% 100%, 28% calc(100% - 7px), 24% 100%, 20% calc(100% - 7px),
    16% 100%, 12% calc(100% - 7px), 8% 100%, 4% calc(100% - 7px),
    0 100%
  );
}
@keyframes cwcFeed {
  0% { transform: translateY(-96%); }
  100% { transform: translateY(0); }
}
.cwc-rcpt-head {
  text-align: center;
  border-bottom: 1px dashed #b9ac9b;
  padding-bottom: 10px;
  margin-bottom: 10px;
}
.cwc-rcpt-head img { width: 64px; height: 64px; object-fit: contain; }
.cwc-rcpt-line {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin: 6px 0;
}
.cwc-rcpt-div { border-top: 1px dashed #b9ac9b; margin: 9px 0; }
.cwc-rcpt-total {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  margin: 8px 0;
}
.cwc-barcode {
  height: 32px;
  margin: 10px auto 6px;
  width: 84%;
  background: repeating-linear-gradient(
    90deg,
    #26201a 0 2px, transparent 2px 4px,
    #26201a 4px 5px, transparent 5px 8px,
    #26201a 8px 11px, transparent 11px 13px,
    #26201a 13px 14px, transparent 14px 17px
  );
}
`

function todayKey() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function loadPrefs() {
  const today = todayKey()
  const fallback = {
    day: today,
    skin: 'calico',
    water: 0,
    eye: 0,
    stretch: 0,
    tasks: 0,
    soundOn: true,
    nightFilter: false,
    triggerOnNextRun: true, // Armed on first launch so user sees live AI-triggered water immediately!
    lastWaterAt: 0,
    lastEyeAt: 0,
    lastStretchAt: 0,
    pos: null,
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PREFS)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (parsed.day !== today) {
      return {
        ...fallback,
        skin: parsed.skin === 'cream' ? 'cream' : 'calico',
        soundOn: parsed.soundOn !== false,
        pos: parsed.pos || null,
      }
    }
    return { ...fallback, ...parsed }
  } catch {
    return fallback
  }
}

function savePrefs(prefs) {
  try {
    window.localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs))
  } catch {}
}

let sharedAudioCtx = null
function playTone(type, enabled) {
  if (!enabled || typeof window === 'undefined') return
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) return
    sharedAudioCtx = sharedAudioCtx || new Ctor()
    const now = sharedAudioCtx.currentTime
    if (type === 'drop') {
      const osc = sharedAudioCtx.createOscillator()
      const gain = sharedAudioCtx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.14)
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
      osc.connect(gain)
      gain.connect(sharedAudioCtx.destination)
      osc.start(now)
      osc.stop(now + 0.24)
    } else if (type === 'chime') {
      ;[659.25, 880].forEach((freq, idx) => {
        const osc = sharedAudioCtx.createOscillator()
        const gain = sharedAudioCtx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + idx * 0.12)
        gain.gain.setValueAtTime(0.001, now + idx * 0.12)
        gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.12 + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.42)
        osc.connect(gain)
        gain.connect(sharedAudioCtx.destination)
        osc.start(now + idx * 0.12)
        osc.stop(now + idx * 0.12 + 0.45)
      })
    }
  } catch {}
}

function downloadReceiptPng(prefs) {
  const canvas = document.createElement('canvas')
  const w = 640
  const ht = 920
  canvas.width = w
  canvas.height = ht
  const c = canvas.getContext('2d')
  if (!c) return

  c.fillStyle = '#e7dfd1'
  c.fillRect(0, 0, w, ht)
  c.fillStyle = '#faf6ed'
  c.fillRect(50, 44, w - 100, ht - 88)
  c.fillStyle = '#e7dfd1'
  for (let x = 50; x < w - 50; x += 24) {
    c.beginPath()
    c.moveTo(x, ht - 44)
    c.lineTo(x + 12, ht - 60)
    c.lineTo(x + 24, ht - 44)
    c.closePath()
    c.fill()
  }

  c.fillStyle = '#26201a'
  c.textAlign = 'center'
  c.font = 'bold 28px monospace'
  c.fillText('COZY WELLNESS RECEIPT', w / 2, 126)
  c.font = '18px monospace'
  c.fillStyle = '#746759'
  c.fillText(`${todayKey()} · DSH COZY WATER CAT`, w / 2, 160)

  const dash = (y) => {
    c.strokeStyle = '#b9ac9b'
    c.setLineDash([8, 6])
    c.beginPath()
    c.moveTo(86, y)
    c.lineTo(w - 86, y)
    c.stroke()
    c.setLineDash([])
  }
  dash(192)

  const rows = [
    ['COMPANION', SKINS[prefs.skin].short + ' Cat'],
    ['HYDRATION', `${prefs.water} cups`],
    ['20-20-20 EYE CARE', `${prefs.eye} breaks`],
    ['ERGONOMIC STRETCH', `${prefs.stretch} times`],
    ['AI RUNS ACCOMPANIED', `${prefs.tasks} runs`],
  ]
  let y = 252
  c.font = '21px monospace'
  rows.forEach(([k, v]) => {
    c.fillStyle = '#3a3027'
    c.textAlign = 'left'
    c.fillText(k, 86, y)
    c.textAlign = 'right'
    c.fillText(v, w - 86, y)
    y += 52
  })

  dash(y + 10)
  y += 66
  const score = Math.min(100, 65 + prefs.water * 6 + prefs.eye * 8 + prefs.stretch * 6)
  c.font = 'bold 26px monospace'
  c.fillStyle = '#26201a'
  c.textAlign = 'left'
  c.fillText('BODY UPTIME SCORE', 86, y)
  c.textAlign = 'right'
  c.fillText(`${score} / 100`, w - 86, y)
  dash(y + 34)

  let bx = 128
  const pat = [4, 3, 2, 5, 6, 3, 2, 4, 5, 2, 4, 6, 3, 2, 5, 3, 6, 2, 4, 3, 5, 4, 2, 6, 3, 4, 2, 5]
  pat.forEach((bw, idx) => {
    if (idx % 2 === 0) {
      c.fillStyle = '#26201a'
      c.fillRect(bx, y + 70, bw * 3, 72)
    }
    bx += bw * 3.5
  })

  c.textAlign = 'center'
  c.font = '18px monospace'
  c.fillStyle = '#746759'
  c.fillText('*DSH-COZY-WATER-CAT*', w / 2, y + 174)
  c.fillText('THANK YOU FOR STAYING HYDRATED', w / 2, y + 210)
  c.fillText('WHILE DEEPSEEK WRITES THE CODE.', w / 2, y + 238)

  const a = document.createElement('a')
  a.download = `dsh-cozy-cat-receipt-${todayKey()}.png`
  a.href = canvas.toDataURL('image/png')
  a.click()
}

/** Isolated hook reader so if DSH changes useSessionStatus in a future version, the pet still works. */
function SessionStatusBridge(props) {
  const useSessionStatus = props.useSessionStatus
  const onRunningChange = props.onRunningChange
  const runningCount = useSessionStatus((snapshot) => {
    if (!snapshot || typeof snapshot.forEach !== 'function') return 0
    let count = 0
    snapshot.forEach((s) => {
      if (s && s.running) count += 1
    })
    return count
  })

  useEffect(() => {
    onRunningChange(runningCount > 0)
  }, [runningCount, onRunningChange])

  return null
}

class SafeBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

function CozyWaterCatOverlay(props) {
  const [prefs, setPrefs] = useState(loadPrefs)
  const [pose, setPose] = useState('offer_water')
  const [bubbleOpen, setBubbleOpen] = useState(true)
  const [eyeSecLeft, setEyeSecLeft] = useState(20)
  const [agentRunning, setAgentRunning] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)

  const prevRunningRef = useRef(false)
  const triggerTimerRef = useRef(null)
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs

  const updatePrefs = useCallback((updater) => {
    setPrefs((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      savePrefs(next)
      return next
    })
  }, [])

  // Eye-care 20-second countdown when in eye_care pose
  useEffect(() => {
    if (pose !== 'eye_care') return undefined
    setEyeSecLeft(20)
    const id = window.setInterval(() => {
      setEyeSecLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id)
          playTone('chime', prefsRef.current.soundOn)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [pose])

  // Sync live DeepSeek Harness Agent running state -> trigger water/eye-care ONLY during AI wait windows!
  const handleRunningChange = useCallback((isRunning) => {
    setAgentRunning(isRunning)
    const wasRunning = prevRunningRef.current
    prevRunningRef.current = isRunning

    if (!wasRunning && isRunning) {
      if (triggerTimerRef.current) window.clearTimeout(triggerTimerRef.current)
      triggerTimerRef.current = window.setTimeout(() => {
        const p = prefsRef.current
        const now = Date.now()
        const hour = new Date().getHours()
        let chosen = null

        if (p.triggerOnNextRun) {
          const cycle = ['offer_water', 'eye_care', 'stretch']
          chosen = cycle[(p.water + p.eye + p.stretch) % cycle.length]
          updatePrefs({ triggerOnNextRun: false })
        } else if (hour >= 23 || hour < 5) {
          if (now - p.lastEyeAt > 35 * 60 * 1000) chosen = 'sleepy'
        } else if (now - p.lastWaterAt > 40 * 60 * 1000) {
          chosen = 'offer_water'
        } else if (now - p.lastEyeAt > 20 * 60 * 1000) {
          chosen = 'eye_care'
        } else if (now - p.lastStretchAt > 60 * 60 * 1000) {
          chosen = 'stretch'
        }

        if (chosen) {
          setPose(chosen)
          setBubbleOpen(true)
          playTone('drop', p.soundOn)
        }
      }, 1500)
    } else if (wasRunning && !isRunning) {
      if (triggerTimerRef.current) {
        window.clearTimeout(triggerTimerRef.current)
        triggerTimerRef.current = null
      }
      updatePrefs((prev) => ({ ...prev, tasks: prev.tasks + 1 }))
      playTone('chime', prefsRef.current.soundOn)
    }
  }, [updatePrefs])

  useEffect(() => () => {
    if (triggerTimerRef.current) window.clearTimeout(triggerTimerRef.current)
  }, [])

  const triggerPose = useCallback((nextPose, open = true) => {
    setPose(nextPose)
    setBubbleOpen(open)
    if (nextPose === 'offer_water' || nextPose === 'happy') {
      playTone('drop', prefsRef.current.soundOn)
    }
  }, [])

  const handlePrimaryCta = useCallback(() => {
    const now = Date.now()
    if (pose === 'offer_water') {
      updatePrefs((p) => ({ ...p, water: p.water + 1, lastWaterAt: now }))
      setPose('happy')
      playTone('chime', prefsRef.current.soundOn)
    } else if (pose === 'eye_care') {
      updatePrefs((p) => ({ ...p, eye: p.eye + 1, lastEyeAt: now }))
      setPose('happy')
      playTone('chime', prefsRef.current.soundOn)
    } else if (pose === 'stretch') {
      updatePrefs((p) => ({ ...p, stretch: p.stretch + 1, lastStretchAt: now }))
      setPose('happy')
      playTone('chime', prefsRef.current.soundOn)
    } else if (pose === 'sleepy') {
      updatePrefs((p) => ({ ...p, nightFilter: true, lastEyeAt: now }))
      setPose('idle')
      setBubbleOpen(false)
      playTone('drop', prefsRef.current.soundOn)
    } else if (pose === 'happy') {
      setPose('idle')
      setBubbleOpen(false)
    } else {
      setPose('happy')
      playTone('drop', prefsRef.current.soundOn)
    }
  }, [pose, updatePrefs])

  // Pointer drag support so user can place the cat anywhere in DSH Desktop
  const anchorRef = useRef(null)
  const dragRef = useRef({ active: false, moved: false, sx: 0, sy: 0, ox: 0, oy: 0 })

  const onPointerDown = (e) => {
    if (!anchorRef.current) return
    const rect = anchorRef.current.getBoundingClientRect()
    dragRef.current = { active: true, moved: false, sx: e.clientX, sy: e.clientY, ox: rect.left, oy: rect.top }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    const d = dragRef.current
    if (!d.active || !anchorRef.current) return
    const dx = e.clientX - d.sx
    const dy = e.clientY - d.sy
    if (Math.hypot(dx, dy) > 6) d.moved = true
    if (!d.moved) return
    const maxL = Math.max(8, window.innerWidth - anchorRef.current.offsetWidth - 8)
    const maxT = Math.max(8, window.innerHeight - anchorRef.current.offsetHeight - 8)
    const left = Math.max(8, Math.min(maxL, d.ox + dx))
    const top = Math.max(8, Math.min(maxT, d.oy + dy))
    anchorRef.current.style.right = 'auto'
    anchorRef.current.style.bottom = 'auto'
    anchorRef.current.style.left = `${left}px`
    anchorRef.current.style.top = `${top}px`
  }

  const onPointerUp = () => {
    const d = dragRef.current
    if (!d.active) return
    d.active = false
    if (d.moved && anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect()
      updatePrefs({ pos: { left: Math.round(rect.left), top: Math.round(rect.top) } })
    } else {
      setBubbleOpen((v) => !v)
    }
  }

  const skin = SKINS[prefs.skin] || SKINS.calico
  const spriteSrc = (SPRITES[skin.id] && SPRITES[skin.id][pose]) || SPRITES.calico.idle
  const copy = POSE_COPY[pose] || POSE_COPY.idle
  const anchorStyle = prefs.pos
    ? { left: `${prefs.pos.left}px`, top: `${prefs.pos.top}px` }
    : { right: '26px', bottom: '86px' }

  const eyeDeg = Math.round(((20 - eyeSecLeft) / 20) * 360)
  const score = Math.min(100, 65 + prefs.water * 6 + prefs.eye * 8 + prefs.stretch * 6)

  return h(
    'div',
    { className: 'cwc-root' },
    // Live session status watcher (safe boundary)
    typeof props.useSessionStatus === 'function'
      ? h(SafeBoundary, null, h(SessionStatusBridge, {
          useSessionStatus: props.useSessionStatus,
          onRunningChange: handleRunningChange,
        }))
      : null,

    // Optional warm paper night filter
    prefs.nightFilter ? h('div', { className: 'cwc-night-tint' }) : null,

    // Floating cat anchor
    h(
      'div',
      {
        ref: anchorRef,
        style: anchorStyle,
        className: `cwc-anchor cwc-pose-${pose}${bubbleOpen ? ' cwc-expanded' : ''}`,
      },
      // Bubble
      bubbleOpen
        ? h(
            'div',
            { className: 'cwc-bubble' },
            h(
              'div',
              { className: 'cwc-bhead' },
              h('span', { className: `cwc-tag ${copy.tagClass}` }, `${copy.tag} · ${skin.short}`),
              h('button', {
                className: 'cwc-close',
                title: '收起气泡',
                onClick: () => setBubbleOpen(false),
              }, '—')
            ),
            h('div', { className: 'cwc-text' }, copy.text),
            h('div', { className: 'cwc-science' }, copy.science),
            pose === 'eye_care'
              ? h(
                  'div',
                  { className: 'cwc-eye-row' },
                  h(
                    'div',
                    {
                      className: 'cwc-ring',
                      style: { background: `conic-gradient(#4ca76a ${eyeDeg}deg, #e4ece6 0deg)` },
                    },
                    h('div', { className: 'cwc-ring-in' }, `${eyeSecLeft}s`)
                  ),
                  h(
                    'div',
                    { className: 'cwc-eye-cue' },
                    eyeSecLeft > 0
                      ? '抬头看 6 米外远方，缓慢眨眼 5 次…'
                      : '20 秒完成！睫状肌已放松 ✨'
                  )
                )
              : null,
            h(
              'div',
              { className: 'cwc-cta-row' },
              h('button', { className: 'cwc-cta-main', onClick: handlePrimaryCta }, copy.cta),
              h('button', {
                className: 'cwc-cta-sub',
                onClick: () => { setPose('idle'); setBubbleOpen(false) },
              }, '先安静陪我')
            )
          )
        : null,

      // Cat sprite stage
      h(
        'div',
        {
          className: 'cwc-stage',
          title: '点击展开/收起气泡 · 按住拖动位置',
          onPointerDown,
          onPointerMove,
          onPointerUp,
        },
        agentRunning ? h('div', { className: 'cwc-status-dot' }, 'AI 运转中') : null,
        h('img', {
          className: 'cwc-cat-img',
          src: spriteSrc,
          alt: skin.name,
          draggable: false,
        })
      ),

      // Mini dock
      h(
        'div',
        { className: 'cwc-dock' },
        h('button', {
          className: 'cwc-dbtn',
          title: `切换萌猫皮肤（当前：${skin.name}）`,
          onClick: () => {
            const nextSkin = prefs.skin === 'calico' ? 'cream' : 'calico'
            updatePrefs({ skin: nextSkin })
            playTone('drop', prefs.soundOn)
          },
        }, prefs.skin === 'calico' ? '🐱' : '☁️'),
        h('button', {
          className: `cwc-dbtn${pose === 'offer_water' ? ' active' : ''}`,
          title: '端水提醒',
          onClick: () => triggerPose('offer_water'),
        }, '💧'),
        h('button', {
          className: `cwc-dbtn${pose === 'eye_care' ? ' active' : ''}`,
          title: '20-20-20 望远镜护眼',
          onClick: () => triggerPose('eye_care'),
        }, '🔭'),
        h('button', {
          className: `cwc-dbtn${pose === 'stretch' ? ' active' : ''}`,
          title: '伸懒腰活动肩颈',
          onClick: () => triggerPose('stretch'),
        }, '🙆'),
        h('button', {
          className: `cwc-dbtn${prefs.nightFilter ? ' active' : ''}`,
          title: '暖纸低蓝光护眼滤镜',
          onClick: () => {
            const next = !prefs.nightFilter
            updatePrefs({ nightFilter: next })
            if (next) triggerPose('sleepy', true)
          },
        }, '🌙'),
        h('button', {
          className: `cwc-dbtn${prefs.triggerOnNextRun ? ' active' : ''}`,
          title: prefs.triggerOnNextRun
            ? '已就绪：下次 AI 开始思考时立刻端水/护眼'
            : '点亮后，下次 AI 开始思考立刻触发健康提醒',
          onClick: () => updatePrefs((p) => ({ ...p, triggerOnNextRun: !p.triggerOnNextRun })),
        }, '⚡'),
        h('button', {
          className: 'cwc-dbtn',
          title: '打印今日萌物健康小票',
          onClick: () => { setReceiptOpen(true); playTone('drop', prefs.soundOn) },
        }, '🧾')
      )
    ),

    // Thermal health receipt modal
    receiptOpen
      ? h(
          'div',
          {
            className: 'cwc-modal-mask',
            onClick: (e) => { if (e.target === e.currentTarget) setReceiptOpen(false) },
          },
          h(
            'div',
            { className: 'cwc-printer-wrap' },
            h('div', { className: 'cwc-printer-slot' }),
            h(
              'div',
              { className: 'cwc-rcpt-clip' },
              h(
                'div',
                { className: 'cwc-rcpt-paper' },
                h(
                  'div',
                  { className: 'cwc-rcpt-head' },
                  h('img', { src: SPRITES[skin.id].offer_water, alt: skin.short }),
                  h('div', { style: { fontSize: '13.5px', fontWeight: 700, letterSpacing: '0.8px' } }, 'COZY WELLNESS RECEIPT'),
                  h('div', { style: { fontSize: '10.5px', color: '#746759', marginTop: '2px' } }, `${todayKey()} · DSH COZY BUDDY`)
                ),
                h('div', { className: 'cwc-rcpt-line' }, h('span', null, 'COMPANION'), h('span', null, skin.name)),
                h('div', { className: 'cwc-rcpt-line' }, h('span', null, 'HYDRATION'), h('span', null, `${prefs.water} cups`)),
                h('div', { className: 'cwc-rcpt-line' }, h('span', null, '20-20-20 EYE CARE'), h('span', null, `${prefs.eye} breaks`)),
                h('div', { className: 'cwc-rcpt-line' }, h('span', null, 'ERGONOMIC STRETCH'), h('span', null, `${prefs.stretch} times`)),
                h('div', { className: 'cwc-rcpt-line' }, h('span', null, 'AI RUNS ACCOMPANIED'), h('span', null, `${prefs.tasks} runs`)),
                h('div', { className: 'cwc-rcpt-div' }),
                h('div', { className: 'cwc-rcpt-total' }, h('span', null, 'BODY UPTIME SCORE'), h('span', null, `${score} / 100`)),
                h('div', { className: 'cwc-rcpt-div' }),
                h('div', { className: 'cwc-barcode' }),
                h(
                  'div',
                  { style: { textAlign: 'center', fontSize: '10.5px', color: '#746759', lineHeight: 1.5 } },
                  '*DSH-COZY-WATER-CAT*',
                  h('br'),
                  'THANK YOU FOR STAYING HYDRATED',
                  h('br'),
                  'WHILE DEEPSEEK WRITES THE CODE.'
                )
              )
            ),
            h(
              'div',
              { style: { display: 'flex', gap: '8px' } },
              h('button', {
                className: 'cwc-cta-main',
                style: { padding: '9px 16px' },
                onClick: () => downloadReceiptPng(prefs),
              }, '⬇️ 保存高清小票 PNG'),
              h('button', {
                className: 'cwc-cta-sub',
                style: { background: '#fffbf4', color: '#36271d', padding: '9px 14px' },
                onClick: () => setReceiptOpen(false),
              }, '关闭')
            )
          )
        )
      : null
  )
}

function apply(ctx) {
  if (typeof document !== 'undefined') {
    ctx.effect(() => {
      let el = document.getElementById(STYLE_ID)
      if (!el) {
        el = document.createElement('style')
        el.id = STYLE_ID
        el.textContent = CSS_TEXT
        document.head.appendChild(el)
      }
      return () => {
        const cur = document.getElementById(STYLE_ID)
        if (cur) cur.remove()
      }
    }, 'dsh-cozy-water-cat: styles')
  }

  ctx.slots.inject('shell.overlay', () => {
    return ctx.slots.register(
      { name: 'shell.overlay', id: 'cozy-water-cat', order: 90 },
      (props) => h(SafeBoundary, null, h(CozyWaterCatOverlay, props))
    )
  })
}

module.exports = {
  name: PLUGIN_ID,
  inject: ['slots'],
  apply,
}
