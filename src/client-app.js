'use strict'

const React = require('react')
const h = React.createElement
const { useState, useEffect, useRef, useCallback } = React

const PLUGIN_ID = 'dsh-cozy-water-cat'
const STYLE_ID = 'dsh-cozy-water-cat-styles'
const STORAGE_KEY_PREFS = 'dsh-cozy-water-cat:prefs:v2'

// Embedded at build time by scripts/build.mjs (zero runtime broken links in Desktop/Web)
const SPRITES = __SPRITES__
const PAPERS = __PAPERS__
const SCENES = __SCENES__
const SFX = __SFX__

const SCENE_MODES = [
  { id: 'auto', label: '自动随情境' },
  { id: 'sunlit_window', label: '晴光窗台' },
  { id: 'meadow_breeze', label: '远山草坡' },
  { id: 'apricot_dusk', label: '杏桃晚霞' },
  { id: 'starry_firefly', label: '月夜萤火' },
  { id: 'off', label: '隐藏风景' },
]

const SKINS = {
  calico: { id: 'calico', name: 'Mimi · 奶橘三花', short: 'Mimi' },
  cream: { id: 'cream', name: 'Mochi · 奶油团子', short: 'Mochi' },
}

/**
 * Scientific Kelvin Warm-Paper Presets
 * Grounded in:
 * - Blackbody Kelvin RGB multipliers (Tanner Helland approximation) for 460-480nm blue-channel attenuation
 * - AAO (American Academy of Ophthalmology) consensus: evening short-wavelength reduction protects
 *   ipRGC / melanopsin circadian signaling, while physical eye strain requires 20-20-20 gaze breaks & blinking.
 */
const EYE_PRESETS = {
  off: {
    id: 'off',
    kelvin: '6500K',
    label: '标准原色',
    short: '原色',
    blueCut: '0%',
    tintRgb: [255, 255, 255],
    tintAlpha: 0,
    vignetteAlpha: 0,
    desc: '无色温偏移，适合设计、调色或对色彩准确度敏感的工作时段。',
  },
  dayPaper: {
    id: 'dayPaper',
    kelvin: '5200K',
    label: '道林柔光',
    short: '5200K',
    blueCut: '约 10%',
    tintRgb: [255, 224, 170],
    tintAlpha: 0.085,
    vignetteAlpha: 0.03,
    desc: '模拟自然光下的微暖道林纸反射，轻度柔化纯白底眩光，保持文字高对比可读性。',
  },
  sunset: {
    id: 'sunset',
    kelvin: '4000K',
    label: '日落暖纸',
    short: '4000K',
    blueCut: '约 27%',
    tintRgb: [255, 186, 102],
    tintAlpha: 0.165,
    vignetteAlpha: 0.06,
    desc: '日落后（18:00–22:30）推荐，温和衰减 460–480 nm 蓝青波段，帮助节律平滑过渡。',
  },
  amber: {
    id: 'amber',
    kelvin: '2800K',
    label: '琥珀书页',
    short: '2800K',
    blueCut: '约 48%',
    tintRgb: [255, 144, 52],
    tintAlpha: 0.255,
    vignetteAlpha: 0.1,
    desc: '深夜（22:30 后）推荐，显著压低 ipRGC 最敏感的 480 nm 波段，减轻褪黑素抑制。',
  },
}

const PAPER_THEMES = {
  washi: {
    id: 'washi',
    label: '和纸',
    swatch: '#f4ede0',
    swatchBorder: '#c9bba6',
    ink: '#2d241d',
    muted: '#7a6b5c',
    divider: 'rgba(130, 112, 92, 0.45)',
    stampBg: 'rgba(182, 86, 60, 0.1)',
    stampColor: '#a64830',
    stampBorder: 'rgba(166, 72, 48, 0.55)',
    barColor: '#2d241d',
    dark: false,
  },
  matcha: {
    id: 'matcha',
    label: '抹茶',
    swatch: '#e5efe1',
    swatchBorder: '#9fb89a',
    ink: '#1f3026',
    muted: '#5d7364',
    divider: 'rgba(93, 115, 100, 0.42)',
    stampBg: 'rgba(58, 112, 74, 0.1)',
    stampColor: '#316441',
    stampBorder: 'rgba(49, 100, 65, 0.5)',
    barColor: '#1f3026',
    dark: false,
  },
  sunset: {
    id: 'sunset',
    label: '晚霞',
    swatch: '#f9e3d5',
    swatchBorder: '#d9a993',
    ink: '#3a2724',
    muted: '#876560',
    divider: 'rgba(150, 108, 100, 0.42)',
    stampBg: 'rgba(184, 92, 78, 0.1)',
    stampColor: '#a54a3d',
    stampBorder: 'rgba(165, 74, 61, 0.52)',
    barColor: '#3a2724',
    dark: false,
  },
  starlight: {
    id: 'starlight',
    label: '星图',
    swatch: '#222c44',
    swatchBorder: '#9b8861',
    ink: '#f6ebd5',
    muted: '#c5b494',
    divider: 'rgba(218, 196, 152, 0.38)',
    stampBg: 'rgba(232, 198, 134, 0.12)',
    stampColor: '#e8c686',
    stampBorder: 'rgba(232, 198, 134, 0.58)',
    barColor: '#eadbc0',
    dark: true,
  },
}

const CUSTOM_PAPER_PROMPT =
  'Vertical 3:4 minimalist Japanese fine-art handmade stationery paper texture background, soft watercolor wash and tiny delicate seasonal illustrations ONLY at the top and bottom margins, the center 80% stays clean, evenly lit, low-contrast matte paper grain for crisp receipt typography. No text, no numbers, no borders.'

const POSE_COPY = {
  idle: {
    tag: '安静陪跑',
    tone: 'neutral',
    text: '我在这儿安安静静陪你写代码，等你让 AI 跑长任务时，我再趁空窗期端水过来。',
    science: '零打断机制：不在你打字时弹窗；点亮「AI 同步」后，下次模型一思考就会自然提醒。',
    cta: '趴下晒晒太阳',
  },
  sunbathe: {
    tag: '窗边晒太阳',
    tone: 'warm',
    text: '阳光和微风都刚刚好，我先趴在这儿眯着眼晒会儿太阳陪你，等 AI 思考时我再起来端水。',
    science: '自然光节律：白天适当接触柔和日照与远景绿意，有助于稳定昼夜节律、让晚上更容易入睡。',
    cta: '摸摸暖呼呼的背',
  },
  roll: {
    tag: '翻肚皮撒娇',
    tone: 'warm',
    text: '咕噜咕噜～翻个肚皮给你打个滚！写代码累了就摸摸本喵软乎乎的小爪垫吧。',
    science: '微休息贴士：双击小猫随时触发翻肚皮打滚；30 秒轻松的笑容能让大脑从紧绷状态迅速回血。',
    cta: '再挠挠下巴',
  },
  offer_water: {
    tag: '端水小提醒',
    tone: 'water',
    text: '趁 DeepSeek 还在运转，先喝两口温水吧。我双手捧稳递给你啦。',
    science: '节律建议：不用一次灌半瓶，趁工具执行的 15 秒补水 2–3 口最容易坚持。',
    cta: '喝完啦',
  },
  eye_care: {
    tag: '20-20-20 护眼',
    tone: 'eye',
    text: '先别盯着流式输出啦，跟我望向 6 米外远方 20 秒，任务跑完我会轻声叫你。',
    science: 'AAO 眼科共识：盯屏时眨眼会从约 20 次/分降到 5 次/分，远眺与主动眨眼才是缓解视疲劳的关键。',
    cta: '远眺完成',
  },
  stretch: {
    tag: '肩颈舒展',
    tone: 'warm',
    text: '已经连续专注很久啦，双臂举高跟本喵一起伸 10 秒大懒腰、慢慢转两圈脖子。',
    science: '体态贴士：头前倾 30° 时颈椎承重接近 18 kg，趁等待间隙抬头展开胸廓立刻松很多。',
    cta: '活动好了',
  },
  happy: {
    tag: '打卡完成',
    tone: 'water',
    text: '为你好好照顾自己干杯。身体和代码一样，长期稳定在线才最酷。',
    science: '已记入今日健康手账，随时可以打开小票工坊，选一张喜欢的纸纹打印留念。',
    cta: '收起卡片',
  },
  sleepy: {
    tag: '深夜护肝提醒',
    tone: 'sleep',
    text: '夜深啦，本喵抱好小枕头都要困了。先切到 2800K 琥珀书页，收个尾早点休息吧。',
    science: '昼夜节律：视网膜 ipRGC 对 460–480 nm 蓝光最敏感，睡前降低色温并保持环境补光更利于入睡。',
    cta: '切到 2800K 琥珀纸',
  },
}

/** Living ambient nature overlay (sun, drifting clouds, gliding birds, petals, fireflies) */
function AmbientNature({ sceneId }) {
  if (!sceneId) return null
  if (sceneId === 'sunlit_window') {
    return h(
      'svg',
      { className: 'cwc-ambient-svg', viewBox: '0 0 240 200', fill: 'none' },
      h('defs', null,
        h('radialGradient', { id: 'cwcSunGlow', cx: '50%', cy: '50%', r: '50%' },
          h('stop', { offset: '0%', stopColor: '#fff9e4', stopOpacity: '0.92' }),
          h('stop', { offset: '42%', stopColor: '#ffe3a3', stopOpacity: '0.45' }),
          h('stop', { offset: '100%', stopColor: '#ffd384', stopOpacity: '0' })
        )
      ),
      // Breathing warm sun halo in upper-left
      h('circle', { className: 'cwc-amb-sun', cx: 66, cy: 48, r: 34, fill: 'url(#cwcSunGlow)' }),
      h('circle', { className: 'cwc-amb-sun-core', cx: 66, cy: 48, r: 10, fill: '#fff8de', opacity: '0.82' }),
      // Soft drifting watercolor cloud wisps
      h('g', { className: 'cwc-amb-cloud cwc-amb-cloud-1' },
        h('path', { d: 'M12 58 C18 48, 34 47, 42 53 C49 49, 62 52, 64 59 C52 63, 24 63, 12 58 Z', fill: 'rgba(255,253,247,0.72)' })
      ),
      h('g', { className: 'cwc-amb-cloud cwc-amb-cloud-2' },
        h('path', { d: 'M20 74 C27 66, 40 66, 47 71 C54 68, 64 71, 66 76 C53 79, 30 79, 20 74 Z', fill: 'rgba(255,252,244,0.58)' })
      ),
      // Gentle gliding pair of tiny birds across the sunlit sky
      h('g', { className: 'cwc-amb-bird cwc-amb-bird-1' },
        h('path', { className: 'cwc-wing', d: 'M-7 1 Q-3.5 -3 0 0 Q3.5 -3 7 1', stroke: '#7b614b', strokeWidth: '1.25', strokeLinecap: 'round' })
      ),
      h('g', { className: 'cwc-amb-bird cwc-amb-bird-2' },
        h('path', { className: 'cwc-wing', d: 'M-5 1 Q-2.5 -2.3 0 0 Q2.5 -2.3 5 1', stroke: '#8c7059', strokeWidth: '1.1', strokeLinecap: 'round' })
      ),
      // Soft floating sunlit petals & golden dust motes
      h('ellipse', { className: 'cwc-amb-petal cwc-amb-petal-1', cx: 82, cy: 52, rx: 3.2, ry: 1.7, fill: '#f4b59e', opacity: '0.82' }),
      h('ellipse', { className: 'cwc-amb-petal cwc-amb-petal-2', cx: 158, cy: 44, rx: 2.7, ry: 1.5, fill: '#f7c8b2', opacity: '0.76' }),
      h('circle', { className: 'cwc-amb-mote cwc-amb-mote-1', cx: 92, cy: 96, r: 1.6, fill: '#fff3c4' }),
      h('circle', { className: 'cwc-amb-mote cwc-amb-mote-2', cx: 146, cy: 82, r: 1.3, fill: '#ffe8a8' })
    )
  }
  if (sceneId === 'meadow_breeze') {
    return h(
      'svg',
      { className: 'cwc-ambient-svg', viewBox: '0 0 240 200', fill: 'none' },
      // Slowly sailing fluffy watercolor clouds
      h('g', { className: 'cwc-amb-cloud cwc-amb-cloud-1' },
        h('path', { d: 'M8 54 C16 42, 34 40, 44 48 C53 43, 68 47, 72 56 C56 60, 22 60, 8 54 Z', fill: 'rgba(255,253,248,0.8)' })
      ),
      h('g', { className: 'cwc-amb-cloud cwc-amb-cloud-2' },
        h('path', { d: 'M14 70 C21 62, 36 61, 44 67 C51 64, 62 67, 64 73 C50 76, 26 76, 14 70 Z', fill: 'rgba(255,252,246,0.64)' })
      ),
      // Birds soaring calmly across the green meadow breeze
      h('g', { className: 'cwc-amb-bird cwc-amb-bird-1' },
        h('path', { className: 'cwc-wing', d: 'M-7 1 Q-3.5 -3.2 0 0 Q3.5 -3.2 7 1', stroke: '#55707d', strokeWidth: '1.25', strokeLinecap: 'round' })
      ),
      h('g', { className: 'cwc-amb-bird cwc-amb-bird-2' },
        h('path', { className: 'cwc-wing', d: 'M-5.2 1 Q-2.6 -2.4 0 0 Q2.6 -2.4 5.2 1', stroke: '#69838f', strokeWidth: '1.1', strokeLinecap: 'round' })
      ),
      // Airy dandelion seeds drifting rightward
      h('circle', { className: 'cwc-amb-seed cwc-amb-seed-1', cx: 64, cy: 112, r: 1.8, fill: '#fffdf7' }),
      h('circle', { className: 'cwc-amb-seed cwc-amb-seed-2', cx: 108, cy: 128, r: 1.5, fill: '#fffdf7' })
    )
  }
  if (sceneId === 'apricot_dusk') {
    return h(
      'svg',
      { className: 'cwc-ambient-svg', viewBox: '0 0 240 200', fill: 'none' },
      h('defs', null,
        h('radialGradient', { id: 'cwcDuskSun', cx: '50%', cy: '50%', r: '50%' },
          h('stop', { offset: '0%', stopColor: '#ffecd0', stopOpacity: '0.88' }),
          h('stop', { offset: '48%', stopColor: '#f7a97c', stopOpacity: '0.42' }),
          h('stop', { offset: '100%', stopColor: '#d98882', stopOpacity: '0' })
        )
      ),
      h('circle', { className: 'cwc-amb-sun', cx: 120, cy: 96, r: 40, fill: 'url(#cwcDuskSun)' }),
      h('g', { className: 'cwc-amb-cloud cwc-amb-cloud-1' },
        h('path', { d: 'M10 64 C20 55, 38 55, 48 61 C58 58, 70 61, 74 67 C56 70, 24 70, 10 64 Z', fill: 'rgba(255,214,178,0.5)' })
      ),
      // Twilight homebound birds
      h('g', { className: 'cwc-amb-bird cwc-amb-bird-1' },
        h('path', { className: 'cwc-wing', d: 'M-6.8 1 Q-3.4 -3 0 0 Q3.4 -3 6.8 1', stroke: '#5d4759', strokeWidth: '1.25', strokeLinecap: 'round' })
      ),
      h('g', { className: 'cwc-amb-bird cwc-amb-bird-2' },
        h('path', { className: 'cwc-wing', d: 'M-5 1 Q-2.5 -2.2 0 0 Q2.5 -2.2 5 1', stroke: '#6f566a', strokeWidth: '1.1', strokeLinecap: 'round' })
      )
    )
  }
  // starry_firefly
  return h(
    'svg',
    { className: 'cwc-ambient-svg', viewBox: '0 0 240 200', fill: 'none' },
    h('defs', null,
      h('radialGradient', { id: 'cwcMoonAura', cx: '50%', cy: '50%', r: '50%' },
        h('stop', { offset: '0%', stopColor: '#fff5d6', stopOpacity: '0.52' }),
        h('stop', { offset: '100%', stopColor: '#d4c398', stopOpacity: '0' })
      ),
      h('radialGradient', { id: 'cwcFirefly', cx: '50%', cy: '50%', r: '50%' },
        h('stop', { offset: '0%', stopColor: '#fff6c7', stopOpacity: '1' }),
        h('stop', { offset: '45%', stopColor: '#f5be62', stopOpacity: '0.55' }),
        h('stop', { offset: '100%', stopColor: '#f5be62', stopOpacity: '0' })
      )
    ),
    // Soft moonlight aura top-right
    h('circle', { className: 'cwc-amb-sun', cx: 168, cy: 46, r: 28, fill: 'url(#cwcMoonAura)' }),
    // Twinkling micro stars
    h('circle', { className: 'cwc-amb-star cwc-amb-star-1', cx: 74, cy: 48, r: 1.4, fill: '#fff5d8' }),
    h('circle', { className: 'cwc-amb-star cwc-amb-star-2', cx: 112, cy: 36, r: 1.2, fill: '#f6ebd0' }),
    h('circle', { className: 'cwc-amb-star cwc-amb-star-3', cx: 144, cy: 58, r: 1.5, fill: '#fff2cc' }),
    // Wandering warm-gold fireflies
    h('circle', { className: 'cwc-amb-ff cwc-amb-ff-1', cx: 68, cy: 138, r: 5.5, fill: 'url(#cwcFirefly)' }),
    h('circle', { className: 'cwc-amb-ff cwc-amb-ff-2', cx: 174, cy: 132, r: 5, fill: 'url(#cwcFirefly)' }),
    h('circle', { className: 'cwc-amb-ff cwc-amb-ff-3', cx: 92, cy: 152, r: 4.5, fill: 'url(#cwcFirefly)' }),
    h('circle', { className: 'cwc-amb-ff cwc-amb-ff-4', cx: 158, cy: 148, r: 4.8, fill: 'url(#cwcFirefly)' })
  )
}

/** Crisp 1.5px warm-ink stationery SVG icons (Zero system emojis on chrome!) */
function Icon({ name, size = 15, strokeWidth = 1.65 }) {
  const base = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { display: 'block', flexShrink: 0 },
  }
  switch (name) {
    case 'cat':
      return h('svg', base,
        h('path', { d: 'M5 10L4 4.5L9.2 7.5C10.9 7 13.1 7 14.8 7.5L20 4.5L19 10C20.3 11.4 21 13.1 21 15C21 18.8 17 21 12 21C7 21 3 18.8 3 15C3 13.1 3.7 11.4 5 10Z' }),
        h('circle', { cx: 9.2, cy: 13.8, r: 0.9, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 14.8, cy: 13.8, r: 0.9, fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'M10.8 16.2C11.4 16.8 12.6 16.8 13.2 16.2' })
      )
    case 'water':
      return h('svg', base,
        h('path', { d: 'M6.5 4.5H17.5L16.1 19.2C16 20.1 15.2 20.8 14.3 20.8H9.7C8.8 20.8 8 20.1 7.9 19.2L6.5 4.5Z' }),
        h('path', { d: 'M7.2 11.5C9 10.6 10.8 12.4 12.5 11.5C14.1 10.7 15.4 11.8 16.8 11.4' })
      )
    case 'eye':
      return h('svg', base,
        h('path', { d: 'M2.5 12C5 7.6 8.3 5.5 12 5.5C15.7 5.5 19 7.6 21.5 12C19 16.4 15.7 18.5 12 18.5C8.3 18.5 5 16.4 2.5 12Z' }),
        h('circle', { cx: 12, cy: 12, r: 3 })
      )
    case 'stretch':
      return h('svg', base,
        h('circle', { cx: 12, cy: 7.5, r: 2.3 }),
        h('path', { d: 'M6 5.5C7.6 8.8 9.6 10.8 12 10.8C14.4 10.8 16.4 8.8 18 5.5' }),
        h('path', { d: 'M12 10.8V19.5' }),
        h('path', { d: 'M8.8 19.5L12 15.8L15.2 19.5' })
      )
    case 'lamp':
      return h('svg', base,
        h('path', { d: 'M19 14.8A7.2 7.2 0 1 1 9.2 5A5.6 5.6 0 0 0 19 14.8Z' }),
        h('path', { d: 'M16.5 5.5V7.5M15.5 6.5H17.5' })
      )
    case 'pulse':
      return h('svg', base,
        h('path', { d: 'M3 12H7.2L9.8 6.5L14.2 17.5L16.8 12H21' })
      )
    case 'receipt':
      return h('svg', base,
        h('path', { d: 'M6 3.5H18V20.5L15.6 18.8L13.2 20.5L10.8 18.8L8.4 20.5L6 18.8V3.5Z' }),
        h('path', { d: 'M9 8.5H15M9 12H15M9 15.2H12.5' })
      )
    case 'download':
      return h('svg', base,
        h('path', { d: 'M12 4.5V15M12 15L8 11M12 15L16 11' }),
        h('path', { d: 'M5 19H19' })
      )
    case 'upload':
      return h('svg', base,
        h('path', { d: 'M12 15.5V5M12 5L8 9M12 5L16 9' }),
        h('path', { d: 'M5 19H19' })
      )
    case 'copy':
      return h('svg', base,
        h('rect', { x: 9, y: 9, width: 10.5, height: 10.5, rx: 2 }),
        h('path', { d: 'M5.5 15H5A1.5 1.5 0 0 1 3.5 13.5V5A1.5 1.5 0 0 1 5 3.5H13.5A1.5 1.5 0 0 1 15 5V5.5' })
      )
    case 'check':
      return h('svg', base, h('path', { d: 'M5 12.5L9.5 17L19 7.5' }))
    case 'close':
      return h('svg', base, h('path', { d: 'M6 6L18 18M18 6L6 18' }))
    case 'minus':
      return h('svg', base, h('path', { d: 'M6 12H18' }))
    case 'sun':
      return h('svg', base,
        h('circle', { cx: 12, cy: 12, r: 4 }),
        h('path', { d: 'M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7.1 7.1M16.9 16.9L18.4 18.4M18.4 5.6L16.9 7.1M7.1 16.9L5.6 18.4' })
      )
    case 'replay':
      return h('svg', base,
        h('path', { d: 'M4 12A8 8 0 1 1 6.3 17.6' }),
        h('path', { d: 'M4 7.5V12.5H9' })
      )
    case 'scene':
      return h('svg', base,
        h('path', { d: 'M3 18L9.2 10.5L13.5 15L16.5 11.8L21 18' }),
        h('circle', { cx: 16.5, cy: 7, r: 1.8 })
      )
    case 'soundOn':
      return h('svg', base,
        h('path', { d: 'M11 5.5L6.8 9H4V15H6.8L11 18.5V5.5Z' }),
        h('path', { d: 'M15 9.2C16.2 10.4 16.2 13.6 15 14.8' }),
        h('path', { d: 'M17.8 6.8C20.2 9.4 20.2 14.6 17.8 17.2' })
      )
    case 'soundOff':
      return h('svg', base,
        h('path', { d: 'M11 5.5L6.8 9H4V15H6.8L11 18.5V5.5Z' }),
        h('path', { d: 'M15.5 9.5L20.5 14.5M20.5 9.5L15.5 14.5' })
      )
    case 'paw':
      return h('svg', base,
        h('circle', { cx: 7.2, cy: 9.2, r: 1.5, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 10.6, cy: 6.8, r: 1.5, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 14.2, cy: 7.1, r: 1.5, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 17.2, cy: 9.8, r: 1.5, fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'M8.5 15.2C8.5 12.6 10.2 11 12 11C13.8 11 15.5 12.6 15.5 15.2C15.5 17 14.2 18 12 18C9.8 18 8.5 17 8.5 15.2Z' })
      )
    case 'music':
      return h('svg', base,
        h('path', { d: 'M9 17.5V6.5L19 4.5V15.5' }),
        h('circle', { cx: 6.8, cy: 17.5, r: 2.2 }),
        h('circle', { cx: 16.8, cy: 15.5, r: 2.2 })
      )
    default:
      return null
  }
}

const CSS_TEXT = `
.cwc-root {
  --cwc-sans: "Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Yu Gothic UI", "Segoe UI", system-ui, sans-serif;
  --cwc-serif: "Palatino Linotype", "Georgia", "Songti SC", "Source Han Serif SC", "Noto Serif SC", "Adobe 宋体 Std L", "STSong", serif;
  --cwc-mono: "Cascadia Mono", "SFMono-Regular", ui-monospace, monospace;
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9500;
  font-family: var(--cwc-sans);
  font-feature-settings: "tnum" 1;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}
.cwc-root *, .cwc-root *::before, .cwc-root *::after {
  box-sizing: border-box;
}
.cwc-kelvin-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9490;
  transition: background-color 0.55s ease, opacity 0.55s ease;
}
.cwc-glare-veil {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9491;
  transition: opacity 0.55s ease;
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

/* Editorial Rice-Paper Popover Card (Bubble & Eye-Care Panel) */
.cwc-card {
  width: 292px;
  background: rgba(253, 250, 244, 0.96);
  color: #32261e;
  border: 1px solid rgba(114, 92, 72, 0.22);
  border-radius: 16px;
  padding: 14px 16px;
  margin-bottom: 10px;
  backdrop-filter: blur(14px);
  box-shadow:
    0 2px 6px rgba(34, 24, 16, 0.06),
    0 16px 38px rgba(24, 17, 11, 0.18);
  position: relative;
  animation: cwcPop 0.28s cubic-bezier(0.22, 1.28, 0.36, 1);
}
.cwc-card::after {
  content: "";
  position: absolute;
  bottom: -6px;
  right: 56px;
  width: 11px;
  height: 11px;
  background: rgba(253, 250, 244, 0.96);
  border-right: 1px solid rgba(114, 92, 72, 0.22);
  border-bottom: 1px solid rgba(114, 92, 72, 0.22);
  transform: rotate(45deg);
}
@keyframes cwcPop {
  0% { opacity: 0; transform: translateY(7px) scale(0.96); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

.cwc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.cwc-kicker {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: #8b5a3c;
  padding: 2.5px 9px 2.5px 7px;
  border-radius: 999px;
  background: rgba(196, 134, 92, 0.11);
}
.cwc-kicker.water { background: rgba(66, 146, 186, 0.11); color: #2b6f93; }
.cwc-kicker.eye { background: rgba(68, 136, 88, 0.11); color: #2f6c42; }
.cwc-kicker.sleep { background: rgba(108, 86, 152, 0.11); color: #5b4487; }
.cwc-kicker.neutral { background: rgba(114, 98, 84, 0.1); color: #675749; }

.cwc-icon-x {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: #8c7b6c;
  border-radius: 7px;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.cwc-icon-x:hover { background: rgba(114, 92, 72, 0.1); color: #32261e; }

.cwc-text {
  font-size: 13px;
  line-height: 1.72;
  font-weight: 400;
  letter-spacing: 0.02em;
  color: #2f241c;
}
.cwc-note {
  margin-top: 9px;
  font-size: 11px;
  line-height: 1.62;
  letter-spacing: 0.015em;
  color: #746354;
  background: rgba(235, 226, 212, 0.48);
  border-left: 1.5px solid rgba(176, 132, 98, 0.45);
  padding: 6px 10px;
  border-radius: 0 7px 7px 0;
}

.cwc-eye-row {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 9px;
  border-radius: 10px;
  background: rgba(68, 136, 88, 0.07);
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
  background: #fdfaf4;
  display: grid;
  place-items: center;
  font-family: ui-monospace, SFMono-Regular, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #2f6c42;
}
.cwc-eye-cue {
  font-size: 11.5px;
  line-height: 1.45;
  color: #2c5739;
}

.cwc-cta-row {
  display: flex;
  gap: 7px;
  margin-top: 11px;
}
.cwc-btn-primary {
  flex: 1;
  border: 1px solid rgba(51, 40, 32, 0.92);
  border-radius: 9px;
  background: linear-gradient(180deg, #3c3027 0%, #2f251e 100%);
  color: #fbf6ed;
  padding: 8px 13px;
  font-family: var(--cwc-sans);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: inset 0 1px 0 rgba(255, 248, 236, 0.12), 0 2px 6px rgba(28, 19, 12, 0.14);
  transition: background 0.16s ease, transform 0.12s ease;
}
.cwc-btn-primary:hover { background: linear-gradient(180deg, #47392e 0%, #372b23 100%); transform: translateY(-0.5px); }
.cwc-btn-ghost {
  border: 1px solid rgba(114, 92, 72, 0.22);
  background: rgba(255, 255, 255, 0.62);
  color: #5e4f42;
  border-radius: 9px;
  padding: 7.5px 11px;
  font-family: var(--cwc-sans);
  font-size: 11.5px;
  font-weight: 400;
  letter-spacing: 0.03em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}
.cwc-btn-ghost:hover { background: rgba(242, 234, 222, 0.82); border-color: rgba(146, 108, 78, 0.35); color: #2e2219; }

/* Scientific Kelvin Warm-Paper Controls */
.cwc-kelvin-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  margin-top: 8px;
}
.cwc-kbtn {
  border: 1px solid rgba(114, 92, 72, 0.2);
  background: rgba(255, 255, 255, 0.72);
  color: #4a3b30;
  border-radius: 10px;
  padding: 7px 9px;
  cursor: pointer;
  text-align: left;
  transition: all 0.16s ease;
}
.cwc-kbtn:hover { border-color: rgba(178, 114, 72, 0.55); background: #fff; }
.cwc-kbtn.active {
  border-color: #a66238;
  background: rgba(224, 152, 102, 0.15);
  color: #2f2117;
}
.cwc-kbtn-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  font-weight: 600;
}
.cwc-kbtn-sub {
  font-family: ui-monospace, SFMono-Regular, monospace;
  font-size: 10px;
  color: #826f5e;
  margin-top: 2px;
}
.cwc-slider-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 10px;
  font-size: 11px;
  color: #6f5e50;
}
.cwc-slider-row input[type="range"] {
  flex: 1;
  accent-color: #9e5c34;
  height: 4px;
  cursor: pointer;
}
.cwc-auto-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px dashed rgba(114, 92, 72, 0.2);
  font-size: 11.5px;
  color: #4f4034;
}
.cwc-switch {
  width: 34px;
  height: 19px;
  border-radius: 999px;
  border: none;
  background: #d5c9ba;
  position: relative;
  cursor: pointer;
  transition: background 0.2s ease;
}
.cwc-switch.on { background: #9e5c34; }
.cwc-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #fffdf9;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  transition: transform 0.2s ease;
}
.cwc-switch.on::after { transform: translateX(15px); }

/* Cat Sprite Stage + Organic Feathered Watercolor Scenery Backdrop */
.cwc-stage {
  position: relative;
  width: 136px;
  height: 136px;
  display: grid;
  place-items: center;
  cursor: grab;
  overflow: visible;
}
.cwc-stage:active { cursor: grabbing; }
.cwc-scene-wrap {
  position: absolute;
  left: 50%;
  bottom: -14px;
  width: 228px;
  height: 192px;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 0;
  animation: cwcSceneDrift 10s ease-in-out infinite;
}
@keyframes cwcSceneDrift {
  0%, 100% { transform: translateX(-50%) translateY(0px) scale(1); }
  50% { transform: translateX(-50%) translateY(-3px) scale(1.025); }
}
.cwc-scene-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  opacity: 0;
  transform: scale(0.92);
  filter: blur(4px);
  transition: opacity 0.95s ease, transform 1.1s cubic-bezier(0.22, 1, 0.36, 1), filter 0.95s ease;
  will-change: opacity, transform, filter;
}
.cwc-scene-layer.active {
  opacity: 0.94;
  transform: scale(1);
  filter: blur(0px);
}
/* Living ambient nature overlay softly masked inside the organic watercolor wash */
.cwc-ambient-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
  -webkit-mask-image: radial-gradient(ellipse 46% 44% at 50% 48%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.58) 76%, transparent 98%);
  mask-image: radial-gradient(ellipse 46% 44% at 50% 48%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.58) 76%, transparent 98%);
}
.cwc-amb-sun {
  transform-box: fill-box;
  transform-origin: center;
  animation: cwcSunPulse 6.8s ease-in-out infinite;
}
.cwc-amb-sun-core {
  transform-box: fill-box;
  transform-origin: center;
  animation: cwcSunPulse 6.8s ease-in-out infinite;
}
@keyframes cwcSunPulse {
  0%, 100% { opacity: 0.78; transform: scale(0.95); }
  50% { opacity: 1; transform: scale(1.1); }
}
.cwc-amb-cloud-1 { animation: cwcCloudDriftA 22s linear infinite; }
.cwc-amb-cloud-2 { animation: cwcCloudDriftB 28s linear -10s infinite; }
@keyframes cwcCloudDriftA {
  0%   { transform: translate(-40px, 2px); opacity: 0; }
  14%  { opacity: 0.85; }
  84%  { opacity: 0.85; }
  100% { transform: translate(190px, -4px); opacity: 0; }
}
@keyframes cwcCloudDriftB {
  0%   { transform: translate(-35px, -2px); opacity: 0; }
  16%  { opacity: 0.72; }
  84%  { opacity: 0.72; }
  100% { transform: translate(185px, 3px); opacity: 0; }
}
.cwc-amb-bird-1 { animation: cwcBirdGlideA 15s ease-in-out infinite; }
.cwc-amb-bird-2 { animation: cwcBirdGlideB 15s ease-in-out -1.1s infinite; }
@keyframes cwcBirdGlideA {
  0%   { transform: translate(26px, 78px) scale(0.75); opacity: 0; }
  16%  { opacity: 0.76; }
  52%  { transform: translate(126px, 48px) scale(0.92); opacity: 0.84; }
  82%  { opacity: 0.65; }
  100% { transform: translate(218px, 34px) scale(0.68); opacity: 0; }
}
@keyframes cwcBirdGlideB {
  0%   { transform: translate(14px, 86px) scale(0.68); opacity: 0; }
  18%  { opacity: 0.64; }
  54%  { transform: translate(112px, 58px) scale(0.82); opacity: 0.72; }
  84%  { opacity: 0.55; }
  100% { transform: translate(206px, 44px) scale(0.62); opacity: 0; }
}
.cwc-wing {
  transform-box: fill-box;
  transform-origin: center;
  animation: cwcWingBeat 1.25s ease-in-out infinite;
}
@keyframes cwcWingBeat {
  0%, 100% { transform: scaleY(1); }
  45% { transform: scaleY(0.32); }
}
.cwc-amb-petal-1 { animation: cwcPetalFall 11s ease-in-out infinite; }
.cwc-amb-petal-2 { animation: cwcPetalFall 14s ease-in-out -5s infinite; }
@keyframes cwcPetalFall {
  0%   { transform: translate(0, 0) rotate(0deg); opacity: 0; }
  15%  { opacity: 0.85; }
  55%  { transform: translate(20px, 42px) rotate(32deg); opacity: 0.78; }
  100% { transform: translate(-8px, 84px) rotate(-18deg); opacity: 0; }
}
.cwc-amb-mote-1 { animation: cwcMoteFloat 7.5s ease-in-out infinite; }
.cwc-amb-mote-2 { animation: cwcMoteFloat 9.2s ease-in-out -3.5s infinite; }
@keyframes cwcMoteFloat {
  0%, 100% { transform: translate(0, 4px); opacity: 0.25; }
  50% { transform: translate(8px, -12px); opacity: 0.92; }
}
.cwc-amb-seed-1 { animation: cwcSeedDrift 13s ease-in-out infinite; }
.cwc-amb-seed-2 { animation: cwcSeedDrift 16s ease-in-out -6s infinite; }
@keyframes cwcSeedDrift {
  0%   { transform: translate(-24px, 8px); opacity: 0; }
  20%  { opacity: 0.82; }
  55%  { transform: translate(48px, -10px); opacity: 0.74; }
  100% { transform: translate(118px, -4px); opacity: 0; }
}
.cwc-amb-star-1 { animation: cwcTwinkle 4.4s ease-in-out infinite; }
.cwc-amb-star-2 { animation: cwcTwinkle 5.6s ease-in-out -1.8s infinite; }
.cwc-amb-star-3 { animation: cwcTwinkle 4.9s ease-in-out -3.1s infinite; }
@keyframes cwcTwinkle {
  0%, 100% { opacity: 0.28; }
  50% { opacity: 0.95; }
}
.cwc-amb-ff-1 { animation: cwcFireflyA 9.5s ease-in-out infinite; }
.cwc-amb-ff-2 { animation: cwcFireflyB 11.2s ease-in-out -2.8s infinite; }
.cwc-amb-ff-3 { animation: cwcFireflyA 10.4s ease-in-out -5.5s infinite; }
.cwc-amb-ff-4 { animation: cwcFireflyB 12.6s ease-in-out -7.2s infinite; }
@keyframes cwcFireflyA {
  0%, 100% { transform: translate(0, 0) scale(0.75); opacity: 0.18; }
  35% { transform: translate(14px, -12px) scale(1.12); opacity: 0.96; }
  70% { transform: translate(-8px, -20px) scale(0.88); opacity: 0.45; }
}
@keyframes cwcFireflyB {
  0%, 100% { transform: translate(0, 0) scale(0.8); opacity: 0.22; }
  40% { transform: translate(-15px, -10px) scale(1.15); opacity: 0.94; }
  75% { transform: translate(8px, -18px) scale(0.85); opacity: 0.4; }
}
.cwc-pose-sunbathe .cwc-cat-img { animation: cwcSunbathe 4.6s ease-in-out infinite; }
@keyframes cwcSunbathe {
  0%, 100% { transform: scaleY(1) scaleX(1) translateY(0); }
  50% { transform: scaleY(1.032) scaleX(0.985) translateY(-1.5px); }
}
.cwc-pose-roll .cwc-cat-img { animation: cwcRollWiggle 1.55s ease-in-out infinite; transform-origin: 50% 68%; }
@keyframes cwcRollWiggle {
  0%, 100% { transform: rotate(-6deg) translateY(0px) scale(1); }
  25% { transform: rotate(7deg) translateY(-3px) scale(1.03, 0.98); }
  50% { transform: rotate(-7.5deg) translateY(-1px) scale(0.99, 1.02); }
  75% { transform: rotate(5.5deg) translateY(-2.5px) scale(1.02, 0.99); }
}
.cwc-hearts {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
}
.cwc-heart-dot {
  position: absolute;
  color: #e48e7b;
  font-size: 13px;
  line-height: 1;
  opacity: 0;
  animation: cwcHeartRise 1.35s ease-out forwards;
}
@keyframes cwcHeartRise {
  0% { opacity: 0; transform: translate(0, 8px) scale(0.5); }
  22% { opacity: 0.95; transform: translate(var(--hx, 0px), -6px) scale(1.08); }
  100% { opacity: 0; transform: translate(calc(var(--hx, 0px) * 1.8), -34px) scale(0.82); }
}

/* =========================================================
   SCREEN-SPACE INTERACTIVE CAT ROAMER, YARN BALL & PAW PRINTS
   ========================================================= */
.cwc-stage.cwc-away .cwc-cat-img { opacity: 0; pointer-events: none; }
.cwc-stage.cwc-away .cwc-scene-wrap { opacity: 0.14; transition: opacity 0.6s ease; }
.cwc-roamer {
  position: fixed;
  width: 124px;
  height: 124px;
  z-index: 9540;
  pointer-events: none;
  display: grid;
  place-items: center;
  will-change: left, top, transform;
}
.cwc-roamer.perched {
  pointer-events: auto;
  cursor: pointer;
}
.cwc-roamer-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 8px 14px rgba(24, 16, 10, 0.24));
  transform-origin: center center;
}
.cwc-roamer.pose-walk .cwc-roamer-img {
  animation: cwcTrotBounce 0.34s ease-in-out infinite;
}
@keyframes cwcTrotBounce {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-7px) rotate(2.5deg); }
}
.cwc-roamer.pose-paw_tap .cwc-roamer-img {
  animation: cwcPawBoop 0.42s cubic-bezier(0.22, 1.35, 0.36, 1) forwards;
}
@keyframes cwcPawBoop {
  0% { transform: translate(0, 0) rotate(0deg); }
  45% { transform: translate(-7px, -4px) rotate(-6deg) scale(1.04); }
  100% { transform: translate(0, 0) rotate(0deg); }
}
.cwc-roamer.pose-happy .cwc-roamer-img {
  animation: cwcHop 0.62s cubic-bezier(0.28, 0.84, 0.42, 1) infinite;
}
.cwc-roamer.pose-sunbathe .cwc-roamer-img {
  animation: cwcSunbathe 4.6s ease-in-out infinite;
}
.cwc-roamer.pose-roll .cwc-roamer-img {
  animation: cwcRollWiggle 1.45s ease-in-out infinite;
}
.cwc-roamer.tumbling .cwc-roamer-img {
  animation: cwcTumbleSpin 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes cwcTumbleSpin {
  0% { transform: rotate(0deg) scale(1); }
  50% { transform: rotate(-195deg) scale(0.95); }
  100% { transform: rotate(-360deg) scale(1); }
}
.cwc-roam-tag {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.03em;
  background: rgba(253, 250, 244, 0.96);
  color: #3a2b20;
  border: 1px solid rgba(138, 106, 78, 0.26);
  box-shadow: 0 4px 14px rgba(24, 16, 10, 0.16);
  animation: cwcPop 0.24s ease-out;
}
.cwc-paw-print {
  position: fixed;
  width: 18px;
  height: 18px;
  color: rgba(154, 114, 82, 0.62);
  pointer-events: none;
  z-index: 9530;
  animation: cwcPawFade 1.55s ease-out forwards;
}
@keyframes cwcPawFade {
  0% { opacity: 0; transform: scale(0.6) rotate(var(--pr, 0deg)); }
  18% { opacity: 0.78; transform: scale(1) rotate(var(--pr, 0deg)); }
  100% { opacity: 0; transform: scale(0.9) rotate(var(--pr, 0deg)); }
}
.cwc-boop-ring {
  position: fixed;
  width: 44px;
  height: 44px;
  margin-left: -22px;
  margin-top: -22px;
  border-radius: 50%;
  border: 2px solid rgba(214, 146, 86, 0.9);
  background: radial-gradient(circle, rgba(255, 224, 168, 0.45) 0%, transparent 70%);
  pointer-events: none;
  z-index: 9545;
  animation: cwcBoopRing 0.78s ease-out forwards;
}
@keyframes cwcBoopRing {
  0% { opacity: 0.95; transform: scale(0.35); }
  100% { opacity: 0; transform: scale(1.9); }
}
.cwc-yarn-ball {
  position: fixed;
  width: 34px;
  height: 34px;
  margin-left: -17px;
  margin-top: -17px;
  pointer-events: none;
  z-index: 9538;
  filter: drop-shadow(0 5px 8px rgba(34, 22, 14, 0.24));
  will-change: left, top, transform, opacity;
}
.cwc-play-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px;
  margin-top: 8px;
}
.cwc-play-btn {
  width: 100%;
  border: 1px solid rgba(114, 92, 72, 0.18);
  background: rgba(255, 255, 255, 0.72);
  color: #32261e;
  border-radius: 10px;
  padding: 8px 10px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: all 0.16s ease;
}
.cwc-play-btn:hover {
  border-color: rgba(166, 98, 56, 0.5);
  background: #fff;
  transform: translateY(-1px);
}
.cwc-play-btn.active {
  border-color: #a66238;
  background: rgba(224, 152, 102, 0.14);
}
.cwc-play-btn-title {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.03em;
  color: #2f2219;
}
.cwc-play-btn-sub {
  font-size: 10.5px;
  color: #7c6b5c;
  line-height: 1.4;
}
.cwc-cat-img {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 8px 16px rgba(24, 16, 10, 0.26));
  transform-origin: bottom center;
  will-change: transform;
}
.cwc-pose-idle .cwc-cat-img { animation: cwcBreathe 3.6s ease-in-out infinite; }
.cwc-pose-offer_water .cwc-cat-img { animation: cwcNudge 2.2s ease-in-out infinite; }
.cwc-pose-eye_care .cwc-cat-img { animation: cwcPeer 3.4s ease-in-out infinite; }
.cwc-pose-stretch .cwc-cat-img { animation: cwcStretch 2.5s ease-in-out infinite; }
.cwc-pose-happy .cwc-cat-img { animation: cwcHop 0.72s cubic-bezier(0.28, 0.84, 0.42, 1) infinite; }
.cwc-pose-sleepy .cwc-cat-img { animation: cwcSleepy 4s ease-in-out infinite; }
@keyframes cwcBreathe {
  0%, 100% { transform: scaleY(1) translateY(0); }
  50% { transform: scaleY(1.024) scaleX(0.988) translateY(-2px); }
}
@keyframes cwcNudge {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  45% { transform: translateY(-5px) rotate(-1.8deg) scale(1.02); }
  75% { transform: translateY(-2px) rotate(1.4deg); }
}
@keyframes cwcPeer {
  0%, 100% { transform: rotate(0deg) translateY(0); }
  50% { transform: rotate(2.2deg) translateY(-2.5px); }
}
@keyframes cwcStretch {
  0%, 100% { transform: scaleY(1) rotate(0deg); }
  45% { transform: scaleY(1.05) scaleX(0.965) rotate(-1.8deg) translateY(-4px); }
  80% { transform: scaleY(1.02) rotate(1.8deg); }
}
@keyframes cwcHop {
  0%, 100% { transform: translateY(0) scale(1); }
  40% { transform: translateY(-11px) scale(1.04, 0.97); }
  70% { transform: translateY(0) scale(1.03, 0.95); }
}
@keyframes cwcSleepy {
  0%, 100% { transform: rotate(-1.4deg) translateY(0); }
  50% { transform: rotate(1.6deg) translateY(2px); }
}

.cwc-live-pill {
  position: absolute;
  top: 6px;
  right: 4px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(34, 28, 24, 0.86);
  color: #f4e6d4;
  border: 1px solid rgba(226, 166, 120, 0.38);
  backdrop-filter: blur(8px);
  pointer-events: none;
}
.cwc-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #e59c6c;
  animation: cwcBlink 1.3s ease-in-out infinite;
}
@keyframes cwcBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

/* Bespoke Warm-Walnut Stationery Mini Dock (Zero System Emojis) */
.cwc-dock {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-top: 3px;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(34, 28, 24, 0.86);
  border: 1px solid rgba(248, 236, 220, 0.14);
  backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(18, 12, 8, 0.28);
  opacity: 0.38;
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.cwc-anchor:hover .cwc-dock,
.cwc-anchor.cwc-expanded .cwc-dock {
  opacity: 1;
}
.cwc-dbtn {
  width: 26px;
  height: 26px;
  border: 1px solid transparent;
  background: transparent;
  color: #d8cdc0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.16s ease;
}
.cwc-dbtn:hover {
  background: rgba(248, 236, 220, 0.12);
  color: #fffaf2;
  transform: translateY(-1px);
}
.cwc-dbtn.active {
  background: rgba(226, 154, 104, 0.22);
  border-color: rgba(226, 154, 104, 0.55);
  color: #f4be96;
}
.cwc-dsep {
  width: 1px;
  height: 14px;
  background: rgba(248, 236, 220, 0.14);
  margin: 0 2px;
}

/* =========================================================
   PERSONALIZED RECEIPT STUDIO MODAL
   ========================================================= */
.cwc-modal-mask {
  position: fixed;
  inset: 0;
  pointer-events: auto;
  background: rgba(18, 15, 12, 0.66);
  backdrop-filter: blur(7px);
  display: grid;
  place-items: center;
  z-index: 9600;
  padding: 20px;
}
.cwc-studio {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  max-width: 720px;
  width: 100%;
  justify-content: center;
}
@media (max-width: 720px) {
  .cwc-studio { flex-direction: column; align-items: center; }
}
.cwc-printer-col {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.cwc-printer-slot {
  width: 348px;
  height: 18px;
  background: linear-gradient(180deg, #3c332c 0%, #241e1a 60%, #191512 100%);
  border-radius: 999px;
  border: 1px solid rgba(236, 198, 152, 0.24);
  box-shadow: inset 0 4px 10px rgba(0, 0, 0, 0.78), 0 8px 20px rgba(0, 0, 0, 0.34);
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cwc-printer-slot::before {
  content: "";
  position: absolute;
  left: 16px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #f0b97b;
  box-shadow: 0 0 8px rgba(240, 185, 123, 0.85);
  animation: cwcFilamentLed 1.8s ease-in-out infinite;
}
.cwc-printer-slot::after {
  content: "";
  position: absolute;
  bottom: -2px;
  left: 22px;
  right: 22px;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgba(245, 186, 122, 0.85), rgba(255, 224, 182, 0.95), rgba(245, 186, 122, 0.85), transparent);
  filter: blur(1px);
  opacity: 0;
  animation: cwcThermalGlow 2.4s ease-out forwards;
}
@keyframes cwcFilamentLed {
  0%, 100% { opacity: 0.95; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.86); }
}
@keyframes cwcThermalGlow {
  0% { opacity: 0; }
  12% { opacity: 1; }
  66% { opacity: 0.85; }
  100% { opacity: 0; }
}
.cwc-rcpt-clip {
  width: 336px;
  overflow: hidden;
  margin-top: -9px;
  padding: 9px 2px 16px;
  perspective: 960px;
}
.cwc-rcpt-paper {
  position: relative;
  background-size: cover;
  background-position: center;
  font-family: var(--cwc-sans);
  padding: 22px 26px 34px;
  box-shadow: 0 24px 54px rgba(10, 7, 5, 0.46);
  transform-origin: top center;
  will-change: transform, opacity;
  animation: cwcRitualFeed 2.15s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  clip-path: polygon(
    0 0, 100% 0, 100% calc(100% - 8px),
    96% 100%, 92% calc(100% - 6px), 88% 100%, 84% calc(100% - 6px),
    80% 100%, 76% calc(100% - 6px), 72% 100%, 68% calc(100% - 6px),
    64% 100%, 60% calc(100% - 6px), 56% 100%, 52% calc(100% - 6px),
    48% 100%, 44% calc(100% - 6px), 40% 100%, 36% calc(100% - 6px),
    32% 100%, 28% calc(100% - 6px), 24% 100%, 20% calc(100% - 6px),
    16% 100%, 12% calc(100% - 6px), 8% 100%, 4% calc(100% - 6px),
    0 100%
  );
}
/* 4-Act Ritual: micro-stepped thermal feed + weightless washi flutter settle */
@keyframes cwcRitualFeed {
  0%   { transform: translateY(-96%) rotateX(14deg) rotateZ(0deg); opacity: 0.72; }
  16%  { transform: translateY(-76%) rotateX(11deg) rotateZ(-0.4deg); opacity: 0.92; }
  22%  { transform: translateY(-73%) rotateX(10deg) rotateZ(-0.3deg); }
  38%  { transform: translateY(-48%) rotateX(8deg) rotateZ(0.45deg); opacity: 1; }
  45%  { transform: translateY(-45%) rotateX(7deg) rotateZ(0.3deg); }
  62%  { transform: translateY(-14%) rotateX(5deg) rotateZ(-0.55deg); }
  74%  { transform: translateY(3px) rotateX(6deg) rotateZ(-0.95deg); }
  87%  { transform: translateY(-1px) rotateX(-2.2deg) rotateZ(0.45deg); }
  100% { transform: translateY(0) rotateX(0deg) rotateZ(0deg); opacity: 1; }
}
/* Soft pearl-gold sheen sweeping across paper fibers after settling */
.cwc-rcpt-paper::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(118deg, transparent 28%, rgba(255, 248, 232, 0.3) 48%, transparent 66%);
  transform: translateX(-130%);
  pointer-events: none;
  z-index: 3;
  animation: cwcPaperSheen 1.1s ease-out 1.85s forwards;
}
@keyframes cwcPaperSheen {
  0% { transform: translateX(-130%); opacity: 0; }
  25% { opacity: 1; }
  100% { transform: translateX(130%); opacity: 0; }
}
/* Staggered Ink-Bloom Develop reveal */
.cwc-ink-row {
  opacity: 0;
  filter: blur(2.2px);
  animation: cwcInkBloom 0.55s ease-out forwards;
}
@keyframes cwcInkBloom {
  0% { opacity: 0; filter: blur(2.4px); transform: translateY(-2px); }
  100% { opacity: 1; filter: blur(0); transform: translateY(0); }
}
.cwc-rcpt-veil {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.cwc-rcpt-body {
  position: relative;
  z-index: 1;
}
.cwc-rcpt-folio {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--cwc-mono);
  font-size: 9px;
  letter-spacing: 0.16em;
  padding-bottom: 9px;
  margin-bottom: 12px;
  border-bottom: 1px solid;
  opacity: 0.78;
}
.cwc-rcpt-head {
  text-align: center;
  padding-bottom: 10px;
}
.cwc-rcpt-halo {
  width: 72px;
  height: 72px;
  margin: 0 auto 7px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.cwc-rcpt-halo img {
  width: 64px;
  height: 64px;
  object-fit: contain;
}
.cwc-rcpt-title {
  font-family: var(--cwc-serif);
  font-size: 17.5px;
  font-weight: 600;
  letter-spacing: 0.24em;
  padding-left: 0.24em;
  line-height: 1.3;
}
.cwc-rcpt-sub {
  font-family: var(--cwc-mono);
  font-size: 9px;
  letter-spacing: 0.22em;
  margin-top: 4px;
  opacity: 0.76;
}
.cwc-stamp {
  display: inline-block;
  margin: 10px auto 2px;
  padding: 3.5px 12px;
  font-family: var(--cwc-sans);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.14em;
  border-radius: 3px;
  border: 1px solid;
  outline: 1px solid;
  outline-offset: -3px;
  opacity: 0;
  transform: rotate(-1.6deg) scale(1.42);
  animation: cwcStampPress 0.42s cubic-bezier(0.22, 1.4, 0.36, 1) 1.72s forwards;
}
@keyframes cwcStampPress {
  0% { opacity: 0; transform: rotate(-5.5deg) scale(1.46); filter: blur(1.5px); }
  65% { opacity: 1; transform: rotate(-1.2deg) scale(0.96); filter: blur(0); }
  100% { opacity: 1; transform: rotate(-1.6deg) scale(1); filter: blur(0); }
}
.cwc-stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid;
  border-bottom: 1px solid;
  padding: 11px 0 10px;
  margin: 10px 0 11px;
}
.cwc-stat-cell {
  text-align: center;
  padding: 0 4px;
}
.cwc-stat-cell + .cwc-stat-cell {
  border-left: 1px solid;
}
.cwc-stat-num {
  font-family: var(--cwc-serif);
  font-size: 21px;
  font-weight: 600;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.cwc-stat-unit {
  font-family: var(--cwc-sans);
  font-size: 10px;
  font-weight: 400;
  margin-left: 2px;
  opacity: 0.72;
}
.cwc-stat-lbl {
  font-size: 10px;
  letter-spacing: 0.08em;
  margin-top: 4px;
  opacity: 0.78;
}
.cwc-leader-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 11.5px;
  margin: 6px 0;
  letter-spacing: 0.03em;
}
.cwc-leader-dots {
  flex: 1;
  border-bottom: 1px dotted;
  opacity: 0.45;
  transform: translateY(-3px);
}
.cwc-score-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 13px;
  margin: 12px 0 11px;
  border-radius: 7px;
  border: 1px solid;
}
.cwc-score-lbl {
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.08em;
}
.cwc-score-en {
  font-family: var(--cwc-mono);
  font-size: 8.5px;
  letter-spacing: 0.16em;
  margin-top: 2px;
  opacity: 0.72;
}
.cwc-score-num {
  font-family: var(--cwc-serif);
  font-size: 25px;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
.cwc-score-den {
  font-family: var(--cwc-mono);
  font-size: 10.5px;
  font-weight: 400;
  margin-left: 3px;
  opacity: 0.68;
}
.cwc-rcpt-memo {
  text-align: center;
  font-family: var(--cwc-serif);
  font-size: 12px;
  font-style: normal;
  letter-spacing: 0.08em;
  line-height: 1.7;
  margin: 10px 0 8px;
  padding: 0 4px;
}
.cwc-barcode {
  height: 20px;
  margin: 10px auto 7px;
  width: 72%;
  opacity: 0.8;
}
.cwc-colophon {
  text-align: center;
  font-family: var(--cwc-mono);
  font-size: 8.5px;
  letter-spacing: 0.22em;
  opacity: 0.68;
}

/* Right-side Customization Panel (Editorial Stationery Counter) */
.cwc-side-panel {
  width: 292px;
  background: rgba(252, 249, 243, 0.97);
  color: #2f241c;
  border: 1px solid rgba(114, 92, 72, 0.22);
  border-radius: 16px;
  padding: 20px 20px 18px;
  box-shadow: 0 20px 44px rgba(10, 7, 5, 0.34);
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.cwc-studio-title {
  font-family: var(--cwc-serif);
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: #2c2119;
}
.cwc-studio-en {
  font-family: var(--cwc-mono);
  font-size: 8.5px;
  letter-spacing: 0.2em;
  color: #8c7b6c;
  margin-top: 2px;
}
.cwc-panel-sec {
  padding-top: 13px;
  border-top: 1px solid rgba(114, 92, 72, 0.12);
}
.cwc-panel-sec-title {
  font-size: 11px;
  font-weight: 500;
  color: #7c6958;
  letter-spacing: 0.06em;
  margin-bottom: 8px;
}
.cwc-swatch-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.cwc-swatch {
  border: 1px solid rgba(114, 92, 72, 0.14);
  border-radius: 10px;
  padding: 6px 4px 7px;
  background: rgba(255, 255, 255, 0.72);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-family: var(--cwc-sans);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: #544539;
  transition: all 0.16s ease;
}
.cwc-swatch:hover { transform: translateY(-1px); background: #fff; border-color: rgba(158, 92, 52, 0.4); }
.cwc-swatch.active {
  border-color: #9e5c34;
  background: rgba(224, 152, 102, 0.11);
  color: #2f2117;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(158, 92, 52, 0.12);
}
.cwc-swatch-card {
  width: 40px;
  height: 50px;
  border-radius: 5px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background-size: cover;
  background-position: center;
  box-shadow: 0 2px 5px rgba(24, 16, 10, 0.1);
}
.cwc-memo-input {
  width: 100%;
  border: 1px solid rgba(114, 92, 72, 0.22);
  border-radius: 9px;
  padding: 8.5px 11px;
  font-family: var(--cwc-sans);
  font-size: 12px;
  letter-spacing: 0.03em;
  background: rgba(255, 255, 255, 0.88);
  color: #2f241c;
  outline: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.cwc-memo-input::placeholder { color: #a89888; }
.cwc-memo-input:focus { border-color: #9e5c34; background: #fff; }
`

function todayKey() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function getCircadianPresetId() {
  const hr = new Date().getHours()
  if (hr >= 22 || hr < 7) return 'amber'
  if (hr >= 18) return 'sunset'
  return 'dayPaper'
}

function resolveActiveSceneId(sceneMode, pose, eyePresetId) {
  if (sceneMode === 'off') return null
  if (sceneMode && sceneMode !== 'auto' && SCENES[sceneMode]) return sceneMode
  if (pose === 'sunbathe') return 'sunlit_window'
  if (pose === 'eye_care' || pose === 'stretch') return 'meadow_breeze'
  if (pose === 'sleepy' || eyePresetId === 'amber') return 'starry_firefly'
  if (eyePresetId === 'sunset') return 'apricot_dusk'
  const hr = new Date().getHours()
  if (hr >= 22 || hr < 5) return 'starry_firefly'
  if (hr >= 17 && hr < 22) return 'apricot_dusk'
  return 'sunlit_window'
}

function getWellnessStamp(prefs) {
  if (prefs.water >= 5 && prefs.eye >= 3) return '满分续航 · WELLNESS'
  if (prefs.water >= 4) return '补水达人 · HYDRATED'
  if (prefs.eye >= 2) return '护眼标兵 · EYE CARE'
  if (prefs.stretch >= 2) return '舒展达人 · POSTURE'
  const hr = new Date().getHours()
  if (hr >= 23 || hr < 5) return '深夜陪伴 · NIGHT OWL'
  return '温柔续航 · COZY DAY'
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
    eyePreset: 'off',
    eyeAuto: false,
    eyeIntensity: 80,
    paperTheme: 'washi',
    sceneMode: 'auto',
    customPaperUrl: '',
    customPaperDark: false,
    memo: '',
    triggerOnNextRun: true,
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
        eyePreset: parsed.eyePreset || 'off',
        eyeAuto: Boolean(parsed.eyeAuto),
        eyeIntensity: typeof parsed.eyeIntensity === 'number' ? parsed.eyeIntensity : 80,
        paperTheme: parsed.paperTheme || 'washi',
        sceneMode: parsed.sceneMode || 'auto',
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
    const toStore = { ...prefs }
    // Avoid exceeding localStorage quota with very large user-uploaded images
    if (toStore.customPaperUrl && toStore.customPaperUrl.length > 260000) {
      toStore.customPaperUrl = ''
    }
    window.localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(toStore))
  } catch {}
}

// Real CC0 studio-recorded foley + cozy looping BGM engine with auto-ducking
const BGM_TRACKS = [
  { id: 'off', label: '背景音乐：关闭' },
  { id: 'bgm_piano', label: '晴光钢琴 · Home Piano' },
  { id: 'bgm_lofi', label: '深夜 Lo-Fi · Starry Rhodes' },
]

const SFX_VOLUMES = {
  water: 0.4,
  cat: 0.34,
  meow: 0.34,
  purr: 0.28,
  bird: 0.26,
  click: 0.32,
  chime: 0.32,
  paper: 0.42,
  stamp: 0.44,
  sparkle: 0.3,
  pop: 0.38,
  patter: 0.34,
}
let printStampTimer = null
let printSparkleTimer = null
let bgmAudio = null
let bgmTrackId = 'off'
let bgmDuckTimer = null
const BGM_BASE_VOL = 0.22

function setBgmTrack(trackId) {
  if (typeof window === 'undefined') return
  if (bgmAudio) {
    try { bgmAudio.pause(); bgmAudio.currentTime = 0 } catch {}
    bgmAudio = null
  }
  bgmTrackId = trackId || 'off'
  if (bgmTrackId === 'off' || !SFX || !SFX[bgmTrackId]) return
  try {
    const a = new window.Audio(SFX[bgmTrackId])
    a.loop = true
    a.volume = 0.02
    const p = a.play()
    if (p && typeof p.catch === 'function') p.catch(() => {})
    bgmAudio = a
    // Smooth cozy fade-in over 600ms
    let step = 0
    const fadeId = window.setInterval(() => {
      step += 1
      if (bgmAudio !== a) { window.clearInterval(fadeId); return }
      a.volume = Math.min(BGM_BASE_VOL, 0.02 + (BGM_BASE_VOL - 0.02) * (step / 12))
      if (step >= 12) window.clearInterval(fadeId)
    }, 50)
  } catch {}
}

function duckBgmBriefly(ms = 1400) {
  if (!bgmAudio) return
  try {
    bgmAudio.volume = 0.09
    if (bgmDuckTimer) window.clearTimeout(bgmDuckTimer)
    bgmDuckTimer = window.setTimeout(() => {
      if (bgmAudio) bgmAudio.volume = BGM_BASE_VOL
    }, ms)
  } catch {}
}

function playClip(name, volumeOverride) {
  if (typeof window === 'undefined' || !SFX || !SFX[name]) return false
  try {
    duckBgmBriefly(name === 'paper' || name === 'chime' || name === 'purr' ? 1900 : 950)
    const audio = new window.Audio(SFX[name])
    audio.volume = typeof volumeOverride === 'number' ? volumeOverride : (SFX_VOLUMES[name] || 0.36)
    const p = audio.play()
    if (p && typeof p.catch === 'function') p.catch(() => {})
    return true
  } catch {
    return false
  }
}

function playTone(type, enabled) {
  if (!enabled || typeof window === 'undefined') return
  if (type === 'print') {
    if (printStampTimer) window.clearTimeout(printStampTimer)
    if (printSparkleTimer) window.clearTimeout(printSparkleTimer)
    window.setTimeout(() => playClip('paper'), 70)
    printStampTimer = window.setTimeout(() => playClip('stamp'), 1700)
    printSparkleTimer = window.setTimeout(() => playClip('sparkle', 0.24), 1920)
    return
  }
  const map = {
    drop: 'water',
    water: 'water',
    cat: 'cat',
    meow: 'meow',
    purr: 'purr',
    bird: 'bird',
    click: 'click',
    chime: 'chime',
    paper: 'paper',
    stamp: 'stamp',
    sparkle: 'sparkle',
    pop: 'pop',
    patter: 'patter',
  }
  const clip = map[type] || 'click'
  playClip(clip)
}

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

async function downloadReceiptPng(prefs, paperUrl, theme, catSpriteSrc) {
  const canvas = document.createElement('canvas')
  const w = 740
  const ht = 1100
  canvas.width = w
  canvas.height = ht
  const c = canvas.getContext('2d')
  if (!c) return

  const SANS = '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Yu Gothic UI", "Segoe UI", sans-serif'
  const SERIF = '"Palatino Linotype", "Georgia", "Songti SC", "Adobe 宋体 Std L", "STSong", serif'
  const MONO = '"Cascadia Mono", "SFMono-Regular", ui-monospace, monospace'

  // Outer studio mat backdrop
  c.fillStyle = theme.dark ? '#111622' : '#e6dfd3'
  c.fillRect(0, 0, w, ht)

  // Paper clip path with fine serrated bottom teeth
  const px = 52
  const py = 44
  const pw = w - 104
  const ph = ht - 88
  c.save()
  c.beginPath()
  c.moveTo(px, py)
  c.lineTo(px + pw, py)
  c.lineTo(px + pw, py + ph - 14)
  const step = 24
  for (let x = px + pw; x > px; x -= step) {
    const nx = Math.max(px, x - step)
    const mx = (x + nx) / 2
    c.lineTo(mx, py + ph)
    c.lineTo(nx, py + ph - 14)
  }
  c.closePath()
  c.clip()

  // Draw artistic stationery paper background
  const bgImg = await loadImg(paperUrl)
  if (bgImg) {
    const scale = Math.max(pw / bgImg.width, ph / bgImg.height)
    const dw = bgImg.width * scale
    const dh = bgImg.height * scale
    c.drawImage(bgImg, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh)
  } else {
    c.fillStyle = theme.dark ? '#1c2438' : '#faf6ee'
    c.fillRect(px, py, pw, ph)
  }

  // Whisper-soft vertical center cushion so text never fights paper motifs
  const grad = c.createLinearGradient(0, py, 0, py + ph)
  if (theme.dark) {
    const mid = prefs.paperTheme === 'custom' ? 'rgba(18, 24, 38, 0.58)' : 'rgba(18, 25, 42, 0.28)'
    grad.addColorStop(0, 'rgba(18, 25, 42, 0.04)')
    grad.addColorStop(0.16, mid)
    grad.addColorStop(0.84, mid)
    grad.addColorStop(1, 'rgba(18, 25, 42, 0.06)')
  } else {
    const mid = prefs.paperTheme === 'custom' ? 'rgba(252, 249, 242, 0.64)' : 'rgba(255, 252, 246, 0.24)'
    grad.addColorStop(0, 'rgba(255, 252, 246, 0.04)')
    grad.addColorStop(0.16, mid)
    grad.addColorStop(0.84, mid)
    grad.addColorStop(1, 'rgba(255, 252, 246, 0.04)')
  }
  c.fillStyle = grad
  c.fillRect(px, py, pw, ph)

  const padX = px + 48
  const rightX = px + pw - 48
  const today = todayKey()
  const folioNo = today.slice(5).replace('-', '')

  // Top folio bar
  c.font = `500 17px ${MONO}`
  c.fillStyle = theme.muted
  c.textAlign = 'left'
  c.fillText(`NO. ${folioNo}`, padX, py + 52)
  c.textAlign = 'right'
  c.fillText(today.replace(/-/g, '.'), rightX, py + 52)
  c.strokeStyle = theme.divider
  c.lineWidth = 1
  c.beginPath()
  c.moveTo(padX, py + 68)
  c.lineTo(rightX, py + 68)
  c.stroke()

  // Soft medallion halo behind cat mascot
  const catCx = w / 2
  const catCy = py + 154
  const halo = c.createRadialGradient(catCx, catCy, 12, catCx, catCy, 76)
  halo.addColorStop(0, theme.dark ? 'rgba(246, 235, 213, 0.16)' : 'rgba(255, 252, 246, 0.55)')
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)')
  c.fillStyle = halo
  c.beginPath()
  c.arc(catCx, catCy, 76, 0, Math.PI * 2)
  c.fill()

  const catImg = await loadImg(catSpriteSrc)
  if (catImg) {
    c.drawImage(catImg, catCx - 66, catCy - 66, 132, 132)
  }

  // Editorial serif title
  c.textAlign = 'center'
  c.fillStyle = theme.ink
  c.font = `600 34px ${SERIF}`
  c.fillText('今 日 陪 伴 手 账', w / 2, py + 266)

  c.fillStyle = theme.muted
  c.font = `500 16px ${MONO}`
  c.fillText('COZY WELLNESS SLIP · DSH', w / 2, py + 298)

  // Refined double-line postage stamp
  const stampText = getWellnessStamp(prefs)
  c.save()
  c.translate(w / 2, py + 342)
  c.rotate(-0.026)
  c.font = `500 18px ${SANS}`
  const tw = c.measureText(stampText).width + 44
  c.fillStyle = theme.stampBg
  c.strokeStyle = theme.stampBorder
  c.lineWidth = 1.5
  c.beginPath()
  c.roundRect(-tw / 2, -19, tw, 38, 6)
  c.fill()
  c.stroke()
  c.lineWidth = 1
  c.beginPath()
  c.roundRect(-tw / 2 + 4, -15, tw - 8, 30, 3)
  c.stroke()
  c.fillStyle = theme.stampColor
  c.fillText(stampText, 0, 7)
  c.restore()

  // 3-Column Editorial Stat Grid
  const gridTop = py + 394
  const gridBot = py + 506
  c.strokeStyle = theme.divider
  c.lineWidth = 1.2
  c.beginPath()
  c.moveTo(padX, gridTop)
  c.lineTo(rightX, gridTop)
  c.moveTo(padX, gridBot)
  c.lineTo(rightX, gridBot)
  c.stroke()

  const colW = (rightX - padX) / 3
  const stats = [
    [String(prefs.water), '杯', '温水补给'],
    [String(prefs.eye), '次', '远眺护眼'],
    [String(prefs.stretch), '次', '肩颈舒展'],
  ]
  stats.forEach(([num, unit, lbl], i) => {
    const cx = padX + colW * i + colW / 2
    if (i > 0) {
      c.strokeStyle = theme.divider
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(padX + colW * i, gridTop + 18)
      c.lineTo(padX + colW * i, gridBot - 18)
      c.stroke()
    }
    c.textAlign = 'center'
    c.fillStyle = theme.ink
    c.font = `600 42px ${SERIF}`
    const nw = c.measureText(num).width
    c.fillText(num, cx - 10, gridTop + 56)
    c.fillStyle = theme.muted
    c.font = `400 18px ${SANS}`
    c.fillText(unit, cx + nw / 2 + 6, gridTop + 54)
    c.font = `400 19px ${SANS}`
    c.fillText(lbl, cx, gridTop + 90)
  })

  // Calm dotted-leader meta rows
  const skin = SKINS[prefs.skin] || SKINS.calico
  const metaRows = [
    ['今日陪跑', skin.name],
    ['AI 协伴轮次', `${prefs.tasks} 轮`],
  ]
  let y = gridBot + 48
  metaRows.forEach(([k, v]) => {
    c.font = `400 21px ${SANS}`
    c.fillStyle = theme.muted
    c.textAlign = 'left'
    c.fillText(k, padX, y)
    const kw = c.measureText(k).width
    c.fillStyle = theme.ink
    c.textAlign = 'right'
    c.fillText(v, rightX, y)
    const vw = c.measureText(v).width
    c.strokeStyle = theme.divider
    c.lineWidth = 1.2
    c.setLineDash([2, 6])
    c.beginPath()
    c.moveTo(padX + kw + 14, y - 6)
    c.lineTo(rightX - vw - 14, y - 6)
    c.stroke()
    c.setLineDash([])
    y += 44
  })

  // Serene Hero Score Band
  const bandY = y + 8
  const bandH = 88
  c.fillStyle = theme.dark ? 'rgba(246, 235, 213, 0.06)' : 'rgba(130, 108, 84, 0.06)'
  c.strokeStyle = theme.divider
  c.lineWidth = 1
  c.beginPath()
  c.roundRect(padX, bandY, rightX - padX, bandH, 12)
  c.fill()
  c.stroke()

  const score = Math.min(100, 65 + prefs.water * 6 + prefs.eye * 8 + prefs.stretch * 6)
  c.textAlign = 'left'
  c.fillStyle = theme.ink
  c.font = `500 22px ${SANS}`
  c.fillText('身心续航指数', padX + 24, bandY + 42)
  c.fillStyle = theme.muted
  c.font = `500 15px ${MONO}`
  c.fillText('BODY UPTIME', padX + 24, bandY + 68)

  c.textAlign = 'right'
  c.fillStyle = theme.muted
  c.font = `400 20px ${MONO}`
  c.fillText('/ 100', rightX - 24, bandY + 56)
  const denW = c.measureText('/ 100').width
  c.fillStyle = theme.ink
  c.font = `600 48px ${SERIF}`
  c.fillText(String(score), rightX - 34 - denW, bandY + 60)

  let curY = bandY + bandH + 46

  // Upright editorial serif quote (NO synthetic italic!)
  if (prefs.memo && prefs.memo.trim()) {
    c.textAlign = 'center'
    c.fillStyle = theme.ink
    c.font = `400 23px ${SERIF}`
    c.fillText(`「 ${prefs.memo.trim().slice(0, 28)} 」`, w / 2, curY)
    curY += 34
  }

  // Refined slim barcode
  let bx = px + 114
  const pat = [4, 3, 2, 5, 6, 3, 2, 4, 5, 2, 4, 6, 3, 2, 5, 3, 6, 2, 4, 3, 5, 4, 2, 6, 3, 4]
  c.globalAlpha = 0.8
  pat.forEach((bw, idx) => {
    if (idx % 2 === 0) {
      c.fillStyle = theme.barColor
      c.fillRect(bx, curY + 14, bw * 2.5, 42)
    }
    bx += bw * 3.1
  })
  c.globalAlpha = 1

  c.textAlign = 'center'
  c.font = `500 15px ${MONO}`
  c.fillStyle = theme.muted
  c.fillText('DSH · COZY WATER CAT', w / 2, curY + 86)

  c.restore()

  const a = document.createElement('a')
  a.download = `cozy-cat-receipt-${prefs.paperTheme}-${today}.png`
  a.href = canvas.toDataURL('image/png')
  a.click()
}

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

function findNewChatButton() {
  if (typeof document === 'undefined') return null
  const nodes = Array.from(document.querySelectorAll('button, [role="button"], a'))
  const exact = nodes.find((el) => {
    if (el.closest('.cwc-root')) return false
    const txt = (el.textContent || '').replace(/\s+/g, ' ').trim()
    const r = el.getBoundingClientRect()
    return r.width > 24 && r.height > 16 && r.top >= 0 && r.left >= 0 && /^(新会话|新建对话|新对话|New\s*(Chat|Session|Conversation))$/i.test(txt)
  })
  if (exact) return exact
  return nodes.find((el) => {
    if (el.closest('.cwc-root')) return false
    const txt = (el.textContent || '').trim()
    const r = el.getBoundingClientRect()
    return r.width > 40 && r.height > 20 && r.left < 280 && r.top < 150 && /(新会话|新建|New)/i.test(txt)
  }) || null
}

function findComposerBox() {
  if (typeof document === 'undefined') return null
  const inputs = Array.from(document.querySelectorAll('textarea, [contenteditable="true"], input[type="text"]'))
  const target = inputs.find((el) => {
    if (el.closest('.cwc-root')) return false
    const r = el.getBoundingClientRect()
    return r.width > 180 && r.height > 18 && r.top > 80
  })
  if (!target) return null
  let box = target
  for (let i = 0; i < 4 && box.parentElement; i++) {
    const pr = box.parentElement.getBoundingClientRect()
    if (pr.width > target.getBoundingClientRect().width + 16 && pr.height < 260 && pr.height > 44) {
      box = box.parentElement
    }
  }
  return box
}

function YarnBallSvg() {
  return h(
    'svg',
    { width: 34, height: 34, viewBox: '0 0 36 36', fill: 'none' },
    h('circle', { cx: 18, cy: 18, r: 14, fill: '#d97a5b', stroke: '#5a3826', strokeWidth: 2 }),
    h('path', { d: 'M8 14C13 9 23 9 28 14', stroke: '#f7dfc9', strokeWidth: 1.8, strokeLinecap: 'round' }),
    h('path', { d: 'M6 20C13 15 23 16 30 22', stroke: '#f7dfc9', strokeWidth: 1.7, strokeLinecap: 'round' }),
    h('path', { d: 'M12 6C11 14 14 23 22 30', stroke: '#b55639', strokeWidth: 1.7, strokeLinecap: 'round' }),
    h('path', { d: 'M22 6C24 14 21 23 13 30', stroke: '#f2ccb0', strokeWidth: 1.5, strokeLinecap: 'round' }),
    h('path', { d: 'M29 25C33 27 33 32 28 33', stroke: '#d97a5b', strokeWidth: 2, strokeLinecap: 'round' })
  )
}

function CozyWaterCatOverlay(props) {
  const [prefs, setPrefs] = useState(loadPrefs)
  const [pose, setPose] = useState('offer_water')
  // panelMode: 'none' | 'bubble' | 'eye_panel' | 'play_panel'
  const [panelMode, setPanelMode] = useState('bubble')
  const [eyeSecLeft, setEyeSecLeft] = useState(20)
  const [agentRunning, setAgentRunning] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [printSeq, setPrintSeq] = useState(0)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [autoTick, setAutoTick] = useState(0)
  const [isBlinking, setIsBlinking] = useState(false)
  const [isWagging, setIsWagging] = useState(false)
  const [heartBurst, setHeartBurst] = useState(0)
  const [roam, setRoam] = useState(null)
  const [pawPrints, setPawPrints] = useState([])
  const [yarnBall, setYarnBall] = useState(null)
  const [boopRing, setBoopRing] = useState(null)
  const [bgmMode, setBgmMode] = useState('off')

  const prevRunningRef = useRef(false)
  const triggerTimerRef = useRef(null)
  const fileInputRef = useRef(null)
  const stageRef = useRef(null)
  const questIdRef = useRef(0)
  const questRafsRef = useRef([])
  const questTimersRef = useRef([])
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs

  const updatePrefs = useCallback((updater) => {
    setPrefs((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      savePrefs(next)
      return next
    })
  }, [])

  // Periodic circadian check when Auto mode is active (every 5 minutes)
  useEffect(() => {
    if (!prefs.eyeAuto) return undefined
    const id = window.setInterval(() => setAutoTick((n) => n + 1), 5 * 60 * 1000)
    return () => window.clearInterval(id)
  }, [prefs.eyeAuto])

  // Natural pixel-locked random eye blinking (with occasional organic double-blink)
  useEffect(() => {
    if (pose !== 'idle' && pose !== 'offer_water') {
      setIsBlinking(false)
      return undefined
    }
    let alive = true
    let t1 = null
    let t2 = null
    let t3 = null
    const schedule = () => {
      const wait = 2900 + Math.random() * 3400
      t1 = window.setTimeout(() => {
        if (!alive) return
        setIsBlinking(true)
        t2 = window.setTimeout(() => {
          if (!alive) return
          setIsBlinking(false)
          if (Math.random() < 0.28) {
            t3 = window.setTimeout(() => {
              if (!alive) return
              setIsBlinking(true)
              t2 = window.setTimeout(() => {
                if (!alive) return
                setIsBlinking(false)
                schedule()
              }, 115)
            }, 165)
          } else {
            schedule()
          }
        }, 145)
      }, wait)
    }
    schedule()
    return () => {
      alive = false
      if (t1) window.clearTimeout(t1)
      if (t2) window.clearTimeout(t2)
      if (t3) window.clearTimeout(t3)
    }
  }, [pose])

  // Natural gentle tail swishing for idle, offer_water, and sunbathe
  useEffect(() => {
    if (pose !== 'idle' && pose !== 'offer_water' && pose !== 'sunbathe') {
      setIsWagging(false)
      return undefined
    }
    let alive = true
    let t1 = null
    let t2 = null
    const loop = () => {
      const pause = 1400 + Math.random() * 1900
      t1 = window.setTimeout(() => {
        if (!alive) return
        setIsWagging(true)
        t2 = window.setTimeout(() => {
          if (!alive) return
          setIsWagging(false)
          loop()
        }, 560 + Math.random() * 360)
      }, pause)
    }
    loop()
    return () => {
      alive = false
      if (t1) window.clearTimeout(t1)
      if (t2) window.clearTimeout(t2)
    }
  }, [pose])

  // 20-20-20 Eye-care countdown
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

  // Sync live DeepSeek Harness Agent running state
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
          setPanelMode('bubble')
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
    setPanelMode(open ? 'bubble' : 'none')
    if (nextPose === 'roll') setHeartBurst((n) => n + 1)
    const cueMap = {
      offer_water: 'water',
      eye_care: 'bird',
      stretch: 'click',
      sunbathe: 'purr',
      roll: 'meow',
      happy: 'chime',
      sleepy: 'chime',
      idle: 'cat',
    }
    playTone(cueMap[nextPose] || 'click', prefsRef.current.soundOn)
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
      updatePrefs((p) => ({ ...p, eyePreset: 'amber', eyeAuto: false, lastEyeAt: now }))
      setPose('idle')
      setPanelMode('none')
      playTone('drop', prefsRef.current.soundOn)
    } else if (pose === 'happy') {
      const hr = new Date().getHours()
      setPose(hr >= 22 || hr < 6 ? 'idle' : 'sunbathe')
      setPanelMode('none')
    } else if (pose === 'sunbathe') {
      // Petting her warm sunlit back makes her joyfully roll over showing her belly!
      setPose('roll')
      setHeartBurst((n) => n + 1)
      playTone('meow', prefsRef.current.soundOn)
    } else if (pose === 'roll') {
      setHeartBurst((n) => n + 1)
      playTone('purr', prefsRef.current.soundOn)
    } else if (pose === 'idle') {
      setPose('sunbathe')
      setPanelMode('none')
      playTone('purr', prefsRef.current.soundOn)
    } else {
      setPose('happy')
      playTone('meow', prefsRef.current.soundOn)
    }
  }, [pose, updatePrefs])

  // Upload custom AI-generated receipt background
  const onFileSelected = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updatePrefs({ paperTheme: 'custom', customPaperUrl: reader.result })
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  // Interactive screen-space quest runner (cancellable, zero overlapping animations)
  const cancelQuest = useCallback(() => {
    questIdRef.current += 1
    questRafsRef.current.forEach((id) => window.cancelAnimationFrame(id))
    questTimersRef.current.forEach((id) => window.clearTimeout(id))
    questRafsRef.current = []
    questTimersRef.current = []
    setYarnBall(null)
    setBoopRing(null)
  }, [])

  useEffect(() => () => {
    cancelQuest()
    setBgmTrack('off')
  }, [cancelQuest])

  const cycleBgm = () => {
    const idx = BGM_TRACKS.findIndex((t) => t.id === bgmMode)
    const next = BGM_TRACKS[(idx + 1) % BGM_TRACKS.length].id
    setBgmMode(next)
    setBgmTrack(next)
    if (next !== 'off') playTone('sparkle', prefsRef.current.soundOn)
  }

  const getHomeOrigin = () => {
    if (stageRef.current) {
      const r = stageRef.current.getBoundingClientRect()
      return { x: r.left + 6, y: r.top + 6 }
    }
    return { x: Math.max(40, window.innerWidth - 160), y: Math.max(80, window.innerHeight - 230) }
  }

  const spawnPawPrint = (x, y, angleDeg) => {
    const pid = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setPawPrints((prev) => [...prev.slice(-10), { id: pid, x, y, rot: angleDeg }])
    const tid = window.setTimeout(() => {
      setPawPrints((prev) => prev.filter((p) => p.id !== pid))
    }, 1600)
    questTimersRef.current.push(tid)
  }

  const waitQuest = (ms, token) =>
    new Promise((resolve) => {
      const tid = window.setTimeout(() => resolve(questIdRef.current === token), ms)
      questTimersRef.current.push(tid)
    })

  const tweenRoam = (token, fromX, fromY, toX, toY, duration, opts = {}) =>
    new Promise((resolve) => {
      const start = performance.now()
      let lastPaw = 0
      const dx = toX - fromX
      const dy = toY - fromY
      const facing = opts.facing || (dx > 8 ? 'right' : 'left')
      const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90

      const step = (now) => {
        if (questIdRef.current !== token) { resolve(false); return }
        const raw = Math.min(1, (now - start) / Math.max(120, duration))
        const ease = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2
        const arcY = opts.arc ? -Math.sin(raw * Math.PI) * opts.arc : 0
        const cx = fromX + dx * ease
        const cy = fromY + dy * ease + arcY
        setRoam({
          x: cx,
          y: cy,
          facing,
          pose: opts.pose || 'walk',
          label: opts.label || '',
          tumbling: Boolean(opts.tumbling),
          perched: false,
        })
        if (opts.paws && now - lastPaw > 230 && raw > 0.08 && raw < 0.92) {
          lastPaw = now
          spawnPawPrint(cx + 56, cy + 96, angle)
        }
        if (raw < 1) {
          const raf = window.requestAnimationFrame(step)
          questRafsRef.current.push(raf)
        } else {
          resolve(true)
        }
      }
      const raf = window.requestAnimationFrame(step)
      questRafsRef.current.push(raf)
    })

  const tweenYarn = (token, fromX, fromY, toX, toY, duration, spinDeg) =>
    new Promise((resolve) => {
      const start = performance.now()
      const step = (now) => {
        if (questIdRef.current !== token) { resolve(false); return }
        const raw = Math.min(1, (now - start) / Math.max(120, duration))
        const ease = 1 - Math.pow(1 - raw, 3)
        const bounceY = -Math.abs(Math.sin(raw * Math.PI * 2.5)) * (1 - raw) * 22
        setYarnBall({
          x: fromX + (toX - fromX) * ease,
          y: fromY + (toY - fromY) * ease + bounceY,
          rot: spinDeg * ease,
          opacity: 1,
        })
        if (raw < 1) {
          const raf = window.requestAnimationFrame(step)
          questRafsRef.current.push(raf)
        } else {
          resolve(true)
        }
      }
      const raf = window.requestAnimationFrame(step)
      questRafsRef.current.push(raf)
    })

  // Quest 1: Trot across DSH to boop the real "新会话" button!
  const runNewChatQuest = async () => {
    cancelQuest()
    const token = questIdRef.current
    const home = getHomeOrigin()
    const btn = findNewChatButton()
    setPanelMode('none')
    playTone('meow', prefsRef.current.soundOn)

    const targetX = btn ? Math.min(window.innerWidth - 150, btn.getBoundingClientRect().right + 2) : 168
    const targetY = btn ? Math.max(12, btn.getBoundingClientRect().top - 42) : 44

    playTone('patter', prefsRef.current.soundOn)
    if (!(await tweenRoam(token, home.x, home.y, targetX, targetY, 1250, { pose: 'walk', paws: true, arc: 22, label: '我来帮你点新会话～' }))) return
    setRoam({ x: targetX, y: targetY, facing: 'left', pose: 'paw_tap', label: '喵爪轻戳！', tumbling: false, perched: false })
    playTone('pop', prefsRef.current.soundOn)
    if (btn) {
      const br = btn.getBoundingClientRect()
      setBoopRing({ id: Date.now(), x: br.left + br.width / 2, y: br.top + br.height / 2 })
      try { btn.click() } catch {}
    } else {
      setBoopRing({ id: Date.now(), x: targetX - 10, y: targetY + 60 })
    }
    if (!(await waitQuest(580, token))) return
    setBoopRing(null)
    setRoam({ x: targetX, y: targetY, facing: 'left', pose: 'happy', label: btn ? '开好新会话啦！' : '戳完回来啦！', tumbling: false, perched: false })
    playTone('sparkle', prefsRef.current.soundOn)
    if (!(await waitQuest(650, token))) return
    playTone('patter', prefsRef.current.soundOn)
    if (!(await tweenRoam(token, targetX, targetY, home.x, home.y, 1180, { pose: 'walk', paws: true, arc: 20, label: '' }))) return
    setRoam(null)
    setPose('sunbathe')
  }

  // Quest 2: Bat a rolling yarn ball across the floor, chase it, and 360° tumble-roll!
  const runYarnQuest = async () => {
    cancelQuest()
    const token = questIdRef.current
    const home = getHomeOrigin()
    setPanelMode('none')

    const floorY = home.y + 92
    const ballStartX = Math.max(140, home.x - 105)
    const ballEndX = Math.max(68, ballStartX - 210)

    setYarnBall({ x: ballStartX, y: floorY - 36, rot: 0, opacity: 1 })
    playTone('pop', prefsRef.current.soundOn)
    if (!(await tweenYarn(token, ballStartX, floorY - 36, ballStartX, floorY, 340, -90))) return

    // Cat trots over to the yarn ball
    const batCatX = ballStartX + 18
    playTone('patter', prefsRef.current.soundOn)
    if (!(await tweenRoam(token, home.x, home.y, batCatX, home.y, 620, { pose: 'walk', paws: true, label: '咦，毛线球！' }))) return

    // Paw tap bats the yarn ball flying across the floor!
    setRoam({ x: batCatX, y: home.y, facing: 'left', pose: 'paw_tap', label: '拍一下～', tumbling: false, perched: false })
    playTone('pop', prefsRef.current.soundOn)
    const yarnPromise = tweenYarn(token, ballStartX, floorY, ballEndX, floorY, 1050, -540)
    if (!(await waitQuest(260, token))) return

    // Cat chases the rolling yarn ball
    const catchX = Math.max(40, ballEndX + 24)
    playTone('patter', prefsRef.current.soundOn)
    const chaseOk = await tweenRoam(token, batCatX, home.y, catchX, home.y, 820, { pose: 'walk', paws: true, label: '别跑！' })
    await yarnPromise
    if (!chaseOk || questIdRef.current !== token) return

    // 360° playful tumble-roll sideways beside the yarn ball!
    playTone('meow', prefsRef.current.soundOn)
    const rollToX = Math.min(window.innerWidth - 150, catchX + 68)
    if (!(await tweenRoam(token, catchX, home.y, rollToX, home.y, 780, { pose: 'roll', facing: 'left', tumbling: true, arc: 14, label: '滚一圈～' }))) return

    setRoam({ x: rollToX, y: home.y, facing: 'left', pose: 'roll', label: '抓到啦 ♥', tumbling: false, perched: false })
    setHeartBurst((n) => n + 1)
    playTone('sparkle', prefsRef.current.soundOn)
    if (!(await waitQuest(1350, token))) return

    setYarnBall(null)
    playTone('patter', prefsRef.current.soundOn)
    if (!(await tweenRoam(token, rollToX, home.y, home.x, home.y, 920, { pose: 'walk', paws: true, label: '' }))) return
    setRoam(null)
    setPose('roll')
  }

  // Quest 3: Hop onto the top edge of DeepSeek Harness chat composer to watch you type!
  const toggleComposerPerch = async () => {
    if (roam && roam.perched) {
      cancelQuest()
      const token = questIdRef.current
      const home = getHomeOrigin()
      playTone('patter', prefsRef.current.soundOn)
      if (!(await tweenRoam(token, roam.x, roam.y, home.x, home.y, 950, { pose: 'walk', paws: true, arc: 18, label: '回晒太阳角啦' }))) return
      setRoam(null)
      setPose('sunbathe')
      return
    }
    cancelQuest()
    const token = questIdRef.current
    const home = getHomeOrigin()
    const box = findComposerBox()
    setPanelMode('none')
    playTone('patter', prefsRef.current.soundOn)

    const br = box ? box.getBoundingClientRect() : { right: window.innerWidth * 0.72, top: window.innerHeight * 0.56 }
    const perchX = Math.max(80, Math.min(window.innerWidth - 160, br.right - 156))
    const perchY = Math.max(40, br.top - 98)

    if (!(await tweenRoam(token, home.x, home.y, perchX, perchY, 1050, { pose: 'walk', paws: true, arc: 24, label: '来输入框陪你写～' }))) return
    setRoam({ x: perchX, y: perchY, facing: 'left', pose: 'sunbathe', label: '趴这儿陪你写 · 点我回角落', tumbling: false, perched: true })
    playTone('purr', prefsRef.current.soundOn)
  }

  // Quest 4: Real 360° sideways tumble-roll right on the floor!
  const runTumbleRoll = async () => {
    cancelQuest()
    const token = questIdRef.current
    const home = getHomeOrigin()
    setPanelMode('none')
    playTone('meow', prefsRef.current.soundOn)
    const leftX = Math.max(40, home.x - 84)
    if (!(await tweenRoam(token, home.x, home.y, leftX, home.y, 760, { pose: 'roll', facing: 'left', tumbling: true, arc: 14, label: '翻滚撒娇～' }))) return
    setRoam({ x: leftX, y: home.y, facing: 'left', pose: 'roll', label: '露肚皮 ♥', tumbling: false, perched: false })
    playTone('sparkle', prefsRef.current.soundOn)
    if (!(await waitQuest(900, token))) return
    if (!(await tweenRoam(token, leftX, home.y, home.x, home.y, 680, { pose: 'roll', facing: 'right', tumbling: true, arc: 10, label: '' }))) return
    setRoam(null)
    setPose('roll')
    setPanelMode('bubble')
    setHeartBurst((n) => n + 1)
    playTone('purr', prefsRef.current.soundOn)
  }

  // Dragging support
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
      setPanelMode((m) => (m === 'none' ? 'bubble' : 'none'))
    }
  }

  // Resolve active scientific Kelvin color temperature (translucent warm glaze safe in Electron stacking contexts)
  void autoTick
  const activePresetId = prefs.eyeAuto ? getCircadianPresetId() : prefs.eyePreset
  const activePreset = EYE_PRESETS[activePresetId] || EYE_PRESETS.off
  const intensity = Math.max(0.25, Math.min(1, (prefs.eyeIntensity || 80) / 100))
  const [tr, tg, tb] = activePreset.tintRgb
  const tintAlpha = (activePreset.tintAlpha * intensity).toFixed(3)
  const vigAlpha = (activePreset.vignetteAlpha * intensity).toFixed(3)
  const eyeActive = activePreset.id !== 'off'

  const skin = SKINS[prefs.skin] || SKINS.calico
  const skinMap = SPRITES[skin.id] || SPRITES.calico
  const frameKey = (isBlinking && skinMap[`${pose}_blink`])
    ? `${pose}_blink`
    : (isWagging && skinMap[`${pose}_wag`])
      ? `${pose}_wag`
      : pose
  const spriteSrc = skinMap[frameKey] || skinMap[pose] || SPRITES.calico.idle
  const activeSceneId = resolveActiveSceneId(prefs.sceneMode || 'auto', pose, activePreset.id)
  const sceneModeMeta = SCENE_MODES.find((m) => m.id === (prefs.sceneMode || 'auto')) || SCENE_MODES[0]
  const copy = POSE_COPY[pose] || POSE_COPY.idle
  const anchorStyle = prefs.pos
    ? { left: `${prefs.pos.left}px`, top: `${prefs.pos.top}px` }
    : { right: '26px', bottom: '86px' }

  const eyeDeg = Math.round(((20 - eyeSecLeft) / 20) * 360)
  const score = Math.min(100, 65 + prefs.water * 6 + prefs.eye * 8 + prefs.stretch * 6)

  // Resolve active receipt paper style
  const isCustomPaper = prefs.paperTheme === 'custom' && Boolean(prefs.customPaperUrl)
  const receiptTheme = isCustomPaper
    ? (prefs.customPaperDark ? PAPER_THEMES.starlight : PAPER_THEMES.washi)
    : (PAPER_THEMES[prefs.paperTheme] || PAPER_THEMES.washi)
  const receiptPaperUrl = isCustomPaper ? prefs.customPaperUrl : (PAPERS[receiptTheme.id] || PAPERS.washi)
  const stampText = getWellnessStamp(prefs)

  return h(
    'div',
    { className: 'cwc-root' },
    typeof props.useSessionStatus === 'function'
      ? h(SafeBoundary, null, h(SessionStatusBridge, {
          useSessionStatus: props.useSessionStatus,
          onRunningChange: handleRunningChange,
        }))
      : null,

    // Translucent warm-paper Kelvin optical veil (works reliably over Electron/WebView stacking contexts)
    eyeActive
      ? h('div', {
          className: 'cwc-kelvin-layer',
          style: {
            backgroundColor: `rgba(${tr}, ${tg}, ${tb}, ${tintAlpha})`,
          },
        })
      : null,
    // Gentle paper-edge luminance cushion for evening/late-night warmth without obscuring text
    eyeActive && activePreset.vignetteAlpha > 0
      ? h('div', {
          className: 'cwc-glare-veil',
          style: {
            background: `radial-gradient(ellipse at center, transparent 52%, rgba(118, 72, 26, ${vigAlpha}) 100%)`,
          },
        })
      : null,

    // Floating cat anchor
    h(
      'div',
      {
        ref: anchorRef,
        style: anchorStyle,
        className: `cwc-anchor cwc-pose-${pose}${panelMode !== 'none' ? ' cwc-expanded' : ''}`,
      },

      // Mode 1: Reminder Story Bubble
      panelMode === 'bubble'
        ? h(
            'div',
            { className: 'cwc-card' },
            h(
              'div',
              { className: 'cwc-head' },
              h(
                'span',
                { className: `cwc-kicker ${copy.tone}` },
                h(Icon, {
                  name: pose === 'offer_water' || pose === 'happy' ? 'water'
                    : pose === 'eye_care' ? 'eye'
                    : pose === 'stretch' ? 'stretch'
                    : pose === 'sunbathe' ? 'sun'
                    : pose === 'sleepy' ? 'lamp' : 'cat',
                  size: 13,
                }),
                `${copy.tag} · ${skin.short}`
              ),
              h('button', {
                className: 'cwc-icon-x',
                title: '收起卡片',
                onClick: () => setPanelMode('none'),
              }, h(Icon, { name: 'minus', size: 14 }))
            ),
            h('div', { className: 'cwc-text' }, copy.text),
            h('div', { className: 'cwc-note' }, copy.science),
            pose === 'eye_care'
              ? h(
                  'div',
                  { className: 'cwc-eye-row' },
                  h(
                    'div',
                    {
                      className: 'cwc-ring',
                      style: { background: `conic-gradient(#428c59 ${eyeDeg}deg, #dce8df 0deg)` },
                    },
                    h('div', { className: 'cwc-ring-in' }, `${eyeSecLeft}s`)
                  ),
                  h(
                    'div',
                    { className: 'cwc-eye-cue' },
                    eyeSecLeft > 0
                      ? '望向 6 米外远方，放松眉心并缓慢眨眼…'
                      : '20 秒完成，睫状肌已放松，点下方打卡'
                  )
                )
              : null,
            h(
              'div',
              { className: 'cwc-cta-row' },
              h('button', { className: 'cwc-btn-primary', onClick: handlePrimaryCta },
                h(Icon, { name: 'check', size: 13 }),
                copy.cta
              ),
              h('button', {
                className: 'cwc-btn-ghost',
                onClick: () => { setPose('sunbathe'); setPanelMode('none') },
              }, pose === 'sunbathe' || pose === 'roll' ? '收起卡片' : '先趴着晒太阳')
            )
          )
        : null,

      // Mode 2: Scientific Circadian Warm-Paper Drawer
      panelMode === 'eye_panel'
        ? h(
            'div',
            { className: 'cwc-card' },
            h(
              'div',
              { className: 'cwc-head' },
              h(
                'span',
                { className: 'cwc-kicker sleep' },
                h(Icon, { name: 'lamp', size: 13 }),
                `科学暖纸护眼 · ${activePreset.kelvin}`
              ),
              h('button', {
                className: 'cwc-icon-x',
                title: '关闭护眼面板',
                onClick: () => setPanelMode('none'),
              }, h(Icon, { name: 'close', size: 13 }))
            ),
            h(
              'div',
              { className: 'cwc-kelvin-grid' },
              Object.values(EYE_PRESETS).map((preset) =>
                h(
                  'button',
                  {
                    key: preset.id,
                    className: `cwc-kbtn${activePreset.id === preset.id ? ' active' : ''}`,
                    onClick: () => {
                      updatePrefs({ eyePreset: preset.id, eyeAuto: false })
                      playTone('click', prefs.soundOn)
                    },
                  },
                  h('div', { className: 'cwc-kbtn-top' },
                    h('span', null, preset.label),
                    h('span', { style: { fontFamily: 'ui-monospace, monospace', fontSize: '10.5px', opacity: 0.78 } }, preset.kelvin)
                  ),
                  h('div', { className: 'cwc-kbtn-sub' }, `480nm 衰减 ${preset.blueCut}`)
                )
              )
            ),
            h(
              'div',
              { className: 'cwc-slider-row' },
              h('span', null, '柔光强度'),
              h('input', {
                type: 'range',
                min: 30,
                max: 100,
                value: prefs.eyeIntensity,
                onChange: (e) => updatePrefs({ eyeIntensity: Number(e.target.value) }),
              }),
              h('span', { style: { fontFamily: 'ui-monospace, monospace', width: '32px', textAlign: 'right' } }, `${prefs.eyeIntensity}%`)
            ),
            h(
              'div',
              { className: 'cwc-auto-row' },
              h('span', null, '按当地时间自动切换色温'),
              h('button', {
                className: `cwc-switch${prefs.eyeAuto ? ' on' : ''}`,
                'aria-label': '自动节律色温',
                onClick: () => updatePrefs((p) => ({ ...p, eyeAuto: !p.eyeAuto })),
              })
            ),
            h(
              'div',
              { className: 'cwc-note' },
              `${activePreset.desc}（据 AAO 共识：降色温主要保护夜间节律与减轻眩光；缓解视疲劳仍需配合 20-20-20 远眺、主动眨眼与环境照明。）`
            )
          )
        : null,

      // Mode 3: Playful Interactive Quests Drawer ("和 Mimi 玩耍")
      panelMode === 'play_panel'
        ? h(
            'div',
            { className: 'cwc-card' },
            h(
              'div',
              { className: 'cwc-head' },
              h(
                'span',
                { className: 'cwc-kicker warm' },
                h(Icon, { name: 'paw', size: 13 }),
                `和 ${skin.short} 一起玩`
              ),
              h('button', {
                className: 'cwc-icon-x',
                title: '关闭玩耍面板',
                onClick: () => setPanelMode('none'),
              }, h(Icon, { name: 'close', size: 13 }))
            ),
            h(
              'div',
              { className: 'cwc-play-grid' },
              h(
                'button',
                { className: 'cwc-play-btn', onClick: runNewChatQuest },
                h('div', { className: 'cwc-play-btn-title' }, '跑去帮我点「新会话」'),
                h('div', { className: 'cwc-play-btn-sub' }, '留下一串小爪印跑到侧栏，抬爪真实拍下新建对话按钮')
              ),
              h(
                'button',
                { className: 'cwc-play-btn', onClick: runYarnQuest },
                h('div', { className: 'cwc-play-btn-title' }, '地上拍毛线球 + 追球打滚'),
                h('div', { className: 'cwc-play-btn-sub' }, '滚出毛线球，看它伸爪拍飞、追球并来个 360° 翻滚')
              ),
              h(
                'button',
                { className: `cwc-play-btn${roam && roam.perched ? ' active' : ''}`, onClick: toggleComposerPerch },
                h('div', { className: 'cwc-play-btn-title' }, roam && roam.perched ? '叫小猫跳回晒太阳角落' : '跳到输入框上沿陪我写'),
                h('div', { className: 'cwc-play-btn-sub' }, '趴在 DeepSeek 聊天输入框边上晃尾巴、轻哼陪你打字')
              ),
              h(
                'button',
                { className: 'cwc-play-btn', onClick: runTumbleRoll },
                h('div', { className: 'cwc-play-btn-title' }, '360° 翻肚皮撒娇打滚'),
                h('div', { className: 'cwc-play-btn-sub' }, '顺着屏幕地面侧翻滚一圈露粉红肉垫（双击小猫也可触发）')
              )
            )
          )
        : null,

      // Cat sprite stage + organic feathered watercolor scenery backdrop
      h(
        'div',
        {
          ref: stageRef,
          className: `cwc-stage${roam ? ' cwc-away' : ''}`,
          title: '单击展开/收起 · 双击 360° 翻肚皮打滚 · 按住拖动位置',
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onDoubleClick: (e) => {
            e.stopPropagation()
            runTumbleRoll()
          },
        },
        h(
          'div',
          { className: 'cwc-scene-wrap', 'aria-hidden': 'true' },
          Object.keys(SCENES).map((sid) =>
            h('img', {
              key: sid,
              className: `cwc-scene-layer${activeSceneId === sid ? ' active' : ''}`,
              src: SCENES[sid],
              alt: '',
              draggable: false,
            })
          ),
          h(AmbientNature, { sceneId: activeSceneId })
        ),
        heartBurst > 0
          ? h(
              'div',
              { key: `hb-${heartBurst}`, className: 'cwc-hearts', 'aria-hidden': 'true' },
              h('span', { className: 'cwc-heart-dot', style: { left: '26%', top: '26%', '--hx': '-10px', animationDelay: '0s' } }, '♥'),
              h('span', { className: 'cwc-heart-dot', style: { left: '54%', top: '16%', '--hx': '4px', animationDelay: '0.14s' } }, '♥'),
              h('span', { className: 'cwc-heart-dot', style: { left: '72%', top: '28%', '--hx': '12px', animationDelay: '0.26s' } }, '♥')
            )
          : null,
        agentRunning
          ? h('div', { className: 'cwc-live-pill' }, h('span', { className: 'cwc-live-dot' }), 'AI 运转中')
          : null,
        h('img', {
          className: 'cwc-cat-img',
          src: spriteSrc,
          alt: skin.name,
          draggable: false,
        })
      ),

      // Bespoke Stationery Line-Icon Mini Dock
      h(
        'div',
        { className: 'cwc-dock' },
        h('button', {
          className: 'cwc-dbtn',
          title: `切换萌猫（当前：${skin.name}）`,
          onClick: () => {
            const nextSkin = prefs.skin === 'calico' ? 'cream' : 'calico'
            updatePrefs({ skin: nextSkin })
            playTone('meow', prefs.soundOn)
          },
        }, h(Icon, { name: 'cat', size: 15 })),
        h('button', {
          className: `cwc-dbtn${(prefs.sceneMode || 'auto') !== 'off' ? ' active' : ''}`,
          title: `背景水彩微景（当前：${sceneModeMeta.label}，点击轮换）`,
          onClick: () => {
            const cur = prefs.sceneMode || 'auto'
            const idx = SCENE_MODES.findIndex((m) => m.id === cur)
            const next = SCENE_MODES[(idx + 1) % SCENE_MODES.length].id
            updatePrefs({ sceneMode: next })
            playTone(next === 'sunlit_window' || next === 'meadow_breeze' ? 'bird' : next === 'off' ? 'click' : 'chime', prefs.soundOn)
          },
        }, h(Icon, { name: 'scene', size: 15 })),
        h('button', {
          className: `cwc-dbtn${panelMode === 'play_panel' || Boolean(roam) ? ' active' : ''}`,
          title: `和 ${skin.short} 互动玩耍（点新会话 / 毛线球 / 趴输入框 / 360°打滚）`,
          onClick: () => {
            setPanelMode((m) => (m === 'play_panel' ? 'none' : 'play_panel'))
            playTone('click', prefs.soundOn)
          },
        }, h(Icon, { name: 'paw', size: 15 })),
        h('span', { className: 'cwc-dsep' }),
        h('button', {
          className: `cwc-dbtn${pose === 'offer_water' && panelMode === 'bubble' ? ' active' : ''}`,
          title: '端水提醒',
          onClick: () => triggerPose('offer_water'),
        }, h(Icon, { name: 'water', size: 15 })),
        h('button', {
          className: `cwc-dbtn${pose === 'eye_care' && panelMode === 'bubble' ? ' active' : ''}`,
          title: '20-20-20 望远镜护眼',
          onClick: () => triggerPose('eye_care'),
        }, h(Icon, { name: 'eye', size: 15 })),
        h('button', {
          className: `cwc-dbtn${pose === 'stretch' && panelMode === 'bubble' ? ' active' : ''}`,
          title: '伸懒腰舒展肩颈',
          onClick: () => triggerPose('stretch'),
        }, h(Icon, { name: 'stretch', size: 15 })),
        h('button', {
          className: `cwc-dbtn${pose === 'sunbathe' ? ' active' : ''}`,
          title: '趴着晒太阳',
          onClick: () => triggerPose('sunbathe'),
        }, h(Icon, { name: 'sun', size: 15 })),
        h('span', { className: 'cwc-dsep' }),
        h('button', {
          className: `cwc-dbtn${eyeActive || panelMode === 'eye_panel' ? ' active' : ''}`,
          title: `科学暖纸护眼（${activePreset.kelvin}）`,
          onClick: () => {
            setPanelMode((m) => (m === 'eye_panel' ? 'none' : 'eye_panel'))
            playTone('click', prefs.soundOn)
          },
        }, h(Icon, { name: 'lamp', size: 15 })),
        h('button', {
          className: `cwc-dbtn${prefs.triggerOnNextRun ? ' active' : ''}`,
          title: prefs.triggerOnNextRun
            ? 'AI 同步已武装：下次模型开始思考 1.5 秒后自动提醒'
            : '点亮后，下次 AI 开始思考时立刻自动触发健康提醒',
          onClick: () => {
            updatePrefs((p) => ({ ...p, triggerOnNextRun: !p.triggerOnNextRun }))
            playTone('click', prefs.soundOn)
          },
        }, h(Icon, { name: 'pulse', size: 15 })),
        h('button', {
          className: `cwc-dbtn${receiptOpen ? ' active' : ''}`,
          title: '个性化健康小票工坊',
          onClick: () => {
            setPrintSeq((n) => n + 1)
            setReceiptOpen(true)
            playTone('print', prefs.soundOn)
          },
        }, h(Icon, { name: 'receipt', size: 15 })),
        h('button', {
          className: `cwc-dbtn${bgmMode !== 'off' ? ' active' : ''}`,
          title: `治愈背景音乐（当前：${(BGM_TRACKS.find((t) => t.id === bgmMode) || BGM_TRACKS[0]).label}，点击切换晴光钢琴 / 深夜 Lo-Fi / 关闭）`,
          onClick: cycleBgm,
        }, h(Icon, { name: 'music', size: 15 })),
        h('button', {
          className: `cwc-dbtn${prefs.soundOn ? ' active' : ''}`,
          title: prefs.soundOn ? '治愈拟音：已开启（点击静音）' : '治愈拟音：已静音（点击开启）',
          onClick: () => {
            const next = !prefs.soundOn
            updatePrefs({ soundOn: next })
            if (next) playTone('water', true)
          },
        }, h(Icon, { name: prefs.soundOn ? 'soundOn' : 'soundOff', size: 15 }))
      )
    ),

    // Screen-space interactive effects: paw-print trail, boop ripple, yarn ball, and roaming cat
    pawPrints.map((p) =>
      h('div', {
        key: p.id,
        className: 'cwc-paw-print',
        style: { left: `${p.x}px`, top: `${p.y}px`, '--pr': `${Math.round(p.rot)}deg` },
      }, h(Icon, { name: 'paw', size: 16 }))
    ),
    boopRing
      ? h('div', {
          key: `boop-${boopRing.id}`,
          className: 'cwc-boop-ring',
          style: { left: `${boopRing.x}px`, top: `${boopRing.y}px` },
        })
      : null,
    yarnBall
      ? h('div', {
          className: 'cwc-yarn-ball',
          style: {
            left: `${yarnBall.x}px`,
            top: `${yarnBall.y}px`,
            opacity: yarnBall.opacity,
            transform: `rotate(${Math.round(yarnBall.rot)}deg)`,
          },
        }, h(YarnBallSvg))
      : null,
    roam
      ? h(
          'div',
          {
            className: `cwc-roamer pose-${roam.pose}${roam.tumbling ? ' tumbling' : ''}${roam.perched ? ' perched' : ''}`,
            style: { left: `${roam.x}px`, top: `${roam.y}px` },
            title: roam.perched ? '点击叫小猫跳回角落' : '',
            onClick: roam.perched ? () => toggleComposerPerch() : undefined,
          },
          roam.label ? h('div', { className: 'cwc-roam-tag' }, roam.label) : null,
          h(
            'div',
            {
              style: {
                width: '100%',
                height: '100%',
                transform: roam.facing === 'right' ? 'scaleX(-1)' : 'none',
              },
            },
            h('img', {
              className: 'cwc-roamer-img',
              src: (roam.perched && isWagging && skinMap.sunbathe_wag) ? skinMap.sunbathe_wag : (skinMap[roam.pose] || skinMap.walk || spriteSrc),
              alt: skin.name,
              draggable: false,
            })
          )
        )
      : null,

    // Hidden local file picker for custom AI-generated receipt paper
    h('input', {
      ref: fileInputRef,
      type: 'file',
      accept: 'image/png,image/jpeg,image/webp',
      style: { display: 'none' },
      onChange: onFileSelected,
    }),

    // Personalized Receipt Studio Modal
    receiptOpen
      ? h(
          'div',
          {
            className: 'cwc-modal-mask',
            onClick: (e) => { if (e.target === e.currentTarget) setReceiptOpen(false) },
          },
          h(
            'div',
            { className: 'cwc-studio' },
            // Left: Live Thermal Printer Preview
            h(
              'div',
              { className: 'cwc-printer-col' },
              h('div', { key: `slot-${printSeq}`, className: 'cwc-printer-slot' }),
              h(
                'div',
                { className: 'cwc-rcpt-clip' },
                h(
                  'div',
                  {
                    key: `paper-${printSeq}-${prefs.paperTheme}-${prefs.customPaperDark ? 'd' : 'l'}`,
                    className: 'cwc-rcpt-paper',
                    style: {
                      backgroundImage: `url("${receiptPaperUrl}")`,
                      color: receiptTheme.ink,
                    },
                  },
                  // Gentle vertical readability cushion (preserves watercolor edges while keeping text crisp)
                  h('div', {
                    className: 'cwc-rcpt-veil',
                    style: {
                      background: receiptTheme.dark
                        ? `linear-gradient(180deg, rgba(18,25,42,0.04) 0%, rgba(18,25,42,${isCustomPaper ? '0.56' : '0.26'}) 16%, rgba(18,25,42,${isCustomPaper ? '0.56' : '0.28'}) 84%, rgba(18,25,42,0.06) 100%)`
                        : `linear-gradient(180deg, rgba(255,252,246,0.04) 0%, rgba(255,252,246,${isCustomPaper ? '0.62' : '0.22'}) 16%, rgba(255,252,246,${isCustomPaper ? '0.62' : '0.22'}) 84%, rgba(255,252,246,0.04) 100%)`,
                    },
                  }),
                  h(
                    'div',
                    { className: 'cwc-rcpt-body' },
                    // Folio Strip
                    h(
                      'div',
                      {
                        className: 'cwc-rcpt-folio cwc-ink-row',
                        style: { borderColor: receiptTheme.divider, color: receiptTheme.muted, animationDelay: '0.22s' },
                      },
                      h('span', null, `NO. ${todayKey().slice(5).replace('-', '')}`),
                      h('span', null, todayKey().replace(/-/g, '.'))
                    ),
                    // Medallion Portrait & Editorial Serif Title
                    h(
                      'div',
                      { className: 'cwc-rcpt-head cwc-ink-row', style: { animationDelay: '0.36s' } },
                      h(
                        'div',
                        {
                          className: 'cwc-rcpt-halo',
                          style: {
                            background: receiptTheme.dark
                              ? 'radial-gradient(circle, rgba(246,235,213,0.16) 0%, transparent 72%)'
                              : 'radial-gradient(circle, rgba(255,252,246,0.62) 0%, transparent 72%)',
                          },
                        },
                        h('img', { src: SPRITES[skin.id].offer_water, alt: skin.short })
                      ),
                      h('div', { className: 'cwc-rcpt-title' }, '今日陪伴手账'),
                      h('div', { className: 'cwc-rcpt-sub', style: { color: receiptTheme.muted } }, 'COZY WELLNESS SLIP · DSH'),
                      h(
                        'div',
                        {
                          className: 'cwc-stamp',
                          style: {
                            background: receiptTheme.stampBg,
                            color: receiptTheme.stampColor,
                            borderColor: receiptTheme.stampBorder,
                            outlineColor: receiptTheme.stampBorder,
                          },
                        },
                        stampText
                      )
                    ),
                    // 3-Column Editorial Stat Grid
                    h(
                      'div',
                      {
                        className: 'cwc-stat-grid cwc-ink-row',
                        style: { borderColor: receiptTheme.divider, animationDelay: '0.62s' },
                      },
                      h(
                        'div',
                        { className: 'cwc-stat-cell' },
                        h('div', { className: 'cwc-stat-num' }, String(prefs.water), h('span', { className: 'cwc-stat-unit', style: { color: receiptTheme.muted } }, '杯')),
                        h('div', { className: 'cwc-stat-lbl', style: { color: receiptTheme.muted } }, '温水补给')
                      ),
                      h(
                        'div',
                        { className: 'cwc-stat-cell', style: { borderColor: receiptTheme.divider } },
                        h('div', { className: 'cwc-stat-num' }, String(prefs.eye), h('span', { className: 'cwc-stat-unit', style: { color: receiptTheme.muted } }, '次')),
                        h('div', { className: 'cwc-stat-lbl', style: { color: receiptTheme.muted } }, '远眺护眼')
                      ),
                      h(
                        'div',
                        { className: 'cwc-stat-cell', style: { borderColor: receiptTheme.divider } },
                        h('div', { className: 'cwc-stat-num' }, String(prefs.stretch), h('span', { className: 'cwc-stat-unit', style: { color: receiptTheme.muted } }, '次')),
                        h('div', { className: 'cwc-stat-lbl', style: { color: receiptTheme.muted } }, '肩颈舒展')
                      )
                    ),
                    // Dotted-leader Companion & AI Runs
                    h(
                      'div',
                      { className: 'cwc-leader-row cwc-ink-row', style: { animationDelay: '0.84s' } },
                      h('span', { style: { color: receiptTheme.muted } }, '今日陪跑'),
                      h('span', { className: 'cwc-leader-dots', style: { borderColor: receiptTheme.divider } }),
                      h('span', null, skin.name)
                    ),
                    h(
                      'div',
                      { className: 'cwc-leader-row cwc-ink-row', style: { animationDelay: '0.98s' } },
                      h('span', { style: { color: receiptTheme.muted } }, 'AI 协伴轮次'),
                      h('span', { className: 'cwc-leader-dots', style: { borderColor: receiptTheme.divider } }),
                      h('span', null, `${prefs.tasks} 轮`)
                    ),
                    // Serene Hero Score Band
                    h(
                      'div',
                      {
                        className: 'cwc-score-band cwc-ink-row',
                        style: {
                          borderColor: receiptTheme.divider,
                          background: receiptTheme.dark ? 'rgba(246,235,213,0.06)' : 'rgba(130,108,84,0.06)',
                          animationDelay: '1.16s',
                        },
                      },
                      h(
                        'div',
                        null,
                        h('div', { className: 'cwc-score-lbl' }, '身心续航指数'),
                        h('div', { className: 'cwc-score-en', style: { color: receiptTheme.muted } }, 'BODY UPTIME')
                      ),
                      h(
                        'div',
                        { style: { display: 'flex', alignItems: 'baseline' } },
                        h('span', { className: 'cwc-score-num' }, String(score)),
                        h('span', { className: 'cwc-score-den', style: { color: receiptTheme.muted } }, '/ 100')
                      )
                    ),
                    // Upright Editorial Serif Quote (No synthetic italic!)
                    prefs.memo && prefs.memo.trim()
                      ? h('div', { className: 'cwc-rcpt-memo cwc-ink-row', style: { animationDelay: '1.36s' } }, `「 ${prefs.memo.trim()} 」`)
                      : null,
                    h('div', {
                      className: 'cwc-barcode cwc-ink-row',
                      style: {
                        animationDelay: '1.48s',
                        background: `repeating-linear-gradient(90deg, ${receiptTheme.barColor} 0 2px, transparent 2px 4px, ${receiptTheme.barColor} 4px 5px, transparent 5px 8px, ${receiptTheme.barColor} 8px 11px, transparent 11px 13px, ${receiptTheme.barColor} 13px 14px, transparent 14px 17px)`,
                      },
                    }),
                    h(
                      'div',
                      { className: 'cwc-colophon cwc-ink-row', style: { color: receiptTheme.muted, animationDelay: '1.58s' } },
                      'DSH · COZY WATER CAT'
                    )
                  )
                )
              )
            ),

            // Right: Stationery Paper & Personalization Controls
            h(
              'div',
              { className: 'cwc-side-panel' },
              h(
                'div',
                { className: 'cwc-head', style: { marginBottom: 0, alignItems: 'flex-start' } },
                h(
                  'div',
                  null,
                  h('div', { className: 'cwc-studio-title' }, '小票纸纹工坊'),
                  h('div', { className: 'cwc-studio-en' }, 'STATIONERY STUDIO')
                ),
                h('button', {
                  className: 'cwc-icon-x',
                  title: '关闭',
                  onClick: () => setReceiptOpen(false),
                }, h(Icon, { name: 'close', size: 14 }))
              ),

              h(
                'div',
                { className: 'cwc-panel-sec' },
                h('div', { className: 'cwc-panel-sec-title' }, '手工艺术纸底'),
                h(
                  'div',
                  { className: 'cwc-swatch-grid' },
                  Object.values(PAPER_THEMES).map((t) =>
                    h(
                      'button',
                      {
                        key: t.id,
                        className: `cwc-swatch${prefs.paperTheme === t.id ? ' active' : ''}`,
                        onClick: () => {
                          updatePrefs({ paperTheme: t.id })
                          setPrintSeq((n) => n + 1)
                          playTone('print', prefs.soundOn)
                        },
                      },
                      h('span', {
                        className: 'cwc-swatch-card',
                        style: {
                          backgroundColor: t.swatch,
                          backgroundImage: `url("${PAPERS[t.id]}")`,
                          borderColor: t.swatchBorder,
                        },
                      }),
                      t.label
                    )
                  )
                )
              ),

              h(
                'div',
                { className: 'cwc-panel-sec' },
                h('div', { className: 'cwc-panel-sec-title' }, 'AI 生图自定义底纸'),
                h(
                  'div',
                  { style: { display: 'flex', gap: '7px' } },
                  h(
                    'button',
                    {
                      className: 'cwc-btn-ghost',
                      style: { flex: 1 },
                      onClick: () => fileInputRef.current && fileInputRef.current.click(),
                    },
                    h(Icon, { name: 'upload', size: 13 }),
                    '上传生图底纸'
                  ),
                  h(
                    'button',
                    {
                      className: 'cwc-btn-ghost',
                      title: '复制纸纹生图提示词，丢给 AI 即可生成限定款底纸',
                      onClick: () => {
                        try {
                          navigator.clipboard.writeText(CUSTOM_PAPER_PROMPT)
                          setCopiedPrompt(true)
                          window.setTimeout(() => setCopiedPrompt(false), 1800)
                        } catch {}
                      },
                    },
                    h(Icon, { name: copiedPrompt ? 'check' : 'copy', size: 13 }),
                    copiedPrompt ? '已复制' : 'Prompt'
                  )
                ),
                isCustomPaper
                  ? h(
                      'div',
                      { className: 'cwc-auto-row', style: { marginTop: '8px', paddingTop: '7px' } },
                      h('span', null, '深色底纸（浅金字）'),
                      h('button', {
                        className: `cwc-switch${prefs.customPaperDark ? ' on' : ''}`,
                        onClick: () => updatePrefs((p) => ({ ...p, customPaperDark: !p.customPaperDark })),
                      })
                    )
                  : null
              ),

              h(
                'div',
                { className: 'cwc-panel-sec' },
                h('div', { className: 'cwc-panel-sec-title' }, '今日一句手账小记'),
                h('input', {
                  className: 'cwc-memo-input',
                  type: 'text',
                  maxLength: 28,
                  placeholder: '例如：修完 Bug 奖励自己一杯热茶',
                  value: prefs.memo || '',
                  onChange: (e) => updatePrefs({ memo: e.target.value }),
                })
              ),

              h(
                'div',
                { style: { display: 'flex', gap: '7px', paddingTop: '2px' } },
                h(
                  'button',
                  {
                    className: 'cwc-btn-primary',
                    style: { padding: '9px 13px' },
                    onClick: () => downloadReceiptPng(prefs, receiptPaperUrl, receiptTheme, SPRITES[skin.id].offer_water),
                  },
                  h(Icon, { name: 'download', size: 14 }),
                  '导出高清 PNG'
                ),
                h(
                  'button',
                  {
                    className: 'cwc-btn-ghost',
                    title: '重播四幕式显影出纸动画',
                    onClick: () => {
                      setPrintSeq((n) => n + 1)
                      playTone('print', prefs.soundOn)
                    },
                  },
                  h(Icon, { name: 'replay', size: 14 }),
                  '重播'
                )
              )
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
