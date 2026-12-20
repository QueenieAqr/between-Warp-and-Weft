// 数字作品卡：把 DIY 织成的一幅小样排成一张「织造档案」式卡片，并导出 PNG。
// 卡面为米白丝纸底（墨字、朱印、缂金细线），设计稿 800 × 1120，按 2 倍绘制为 1600 × 2240。
// 卡片元素：朱印与字标、织片（逐丝线纹理）、竖排题名、竖排题句、主题/构图/套色/线色、织造记录、创作编号。

import { MOTIFS, buildDiyArtwork } from '../data/motifs.js'
import { hexToRgb, renderSilkCanvas } from './silkTexture.js'

export const CARD_W = 800
export const CARD_H = 1120

/* —— 米白卡面的配色 —— */
const INK = '#1B2522'
const INK_SOFT = 'rgba(27,36,33,0.72)'
const INK_FAINT = 'rgba(27,36,33,0.56)'
const INK_LINE = 'rgba(27,36,33,0.16)'
const GOLD = '#A57F35'
const GOLD_LINE = 'rgba(165,127,53,0.66)'
const CINNABAR_DEEP = '#A6321F'

const F_MAIN = '"Huiwen Mincho", "Noto Serif SC Variable", "Noto Serif SC", serif'
const F_BOLD = '"Noto Serif SC Variable", "Noto Serif SC", serif'
const F_LATIN = '"Cormorant Garamond", Georgia, serif'
const F_NARR = '"LXGW WenKai", "Kaiti SC", serif'

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

export function ganzhiYear(year) {
  const s = STEMS[(((year - 4) % 10) + 10) % 10]
  const b = BRANCHES[(((year - 4) % 12) + 12) % 12]
  return s + b
}

export function defaultWorkName(work) {
  const m = MOTIFS.find((x) => x.id === work?.motifId)
  const base = m?.poetic || '小幅'
  const suffix = work?.composition === 'mirror' ? '对影' : work?.composition === 'cluster' ? '团簇' : ''
  return base + suffix
}

export async function ensureCardFonts() {
  if (typeof document === 'undefined' || !document.fonts) return
  const specs = [
    `400 40px "Huiwen Mincho"`,
    `900 20px "Noto Serif SC Variable"`,
    `500 16px "Cormorant Garamond"`,
    `600 28px "Cormorant Garamond"`,
    `400 18px "LXGW WenKai"`,
  ]
  try {
    await Promise.all(specs.map((s) => document.fonts.load(s)))
    await document.fonts.ready
  } catch {
    /* 字体加载失败时退回系统字 */
  }
}

/* —— 织片纹理缓存（同一幅作品只渲染一次） —— */
let _texKey = ''
let _texCanvas = null
function getPieceTexture(work, pxW, pxH) {
  const key = `${work.motifId}|${work.composition}|${work.colors.join(',')}|${pxW}x${pxH}`
  if (_texKey === key && _texCanvas) return _texCanvas
  const cols = work.cols || 240
  const rows = work.rows || 285
  const art = buildDiyArtwork(work.motifId, work.composition, cols, rows)
  _texCanvas = renderSilkCanvas({
    width: pxW,
    height: pxH,
    cols,
    rows,
    idGrid: art.ids,
    shade: art.shade,
    palette: work.colors.map(hexToRgb),
    sheen: 0.5,
    seam: 0.34,
    warpMix: 1,
    shadeLift: 1,
    relief: 1.1,
    glow: 0.32,
    sheenBand: 0.28,
    vignette: 0.18,
  })
  _texKey = key
  return _texCanvas
}

/* —— 绘制小工具 —— */

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// 水平逐字排布（可控字距；align: 'left' | 'right' | 'center'）
function trackedText(ctx, text, x, y, { font, fill, tracking = 0, align = 'left' }) {
  const chars = Array.from(text)
  ctx.save()
  ctx.font = font
  ctx.fillStyle = fill
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  const widths = chars.map((ch) => ctx.measureText(ch).width)
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1)
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx, y)
    cx += widths[i] + tracking
  }
  ctx.restore()
  return total
}

// 竖排逐字：一列字从上往下写
function verticalText(ctx, text, cx, top, { font, fill, step, size }) {
  const chars = Array.from(text)
  ctx.save()
  ctx.font = font
  ctx.fillStyle = fill
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx, top + size * 0.52 + i * step)
  }
  ctx.restore()
  return top + chars.length * step
}

function drawSeal(ctx, x, y, size, chars = ['缂', '影', '传', '心']) {
  ctx.save()
  ctx.translate(x + size / 2, y + size / 2)
  ctx.rotate((-1.5 * Math.PI) / 180)
  ctx.translate(-size / 2, -size / 2)
  const g = ctx.createLinearGradient(0, 0, size, size)
  g.addColorStop(0, '#C8482F')
  g.addColorStop(0.46, '#BD3B2A')
  g.addColorStop(1, '#8E2C1F')
  ctx.fillStyle = g
  roundRect(ctx, 0, 0, size, size, size * 0.04)
  ctx.fill()
  const rg = ctx.createRadialGradient(size * 0.24, size * 0.16, 0, size * 0.24, size * 0.16, size * 0.95)
  rg.addColorStop(0, 'rgba(255,170,132,0.34)')
  rg.addColorStop(0.55, 'rgba(255,170,132,0)')
  ctx.fillStyle = rg
  roundRect(ctx, 0, 0, size, size, size * 0.04)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,236,214,0.32)'
  ctx.lineWidth = 1
  roundRect(ctx, 0.5, 0.5, size - 1, size - 1, size * 0.04)
  ctx.stroke()

  ctx.fillStyle = '#F8EEDF'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 ${Math.round(size * 0.3)}px ${F_BOLD}`
  const pad = size * 0.11
  const inner = size - pad * 2
  const colR = size - pad - inner / 4
  const colL = pad + inner / 4
  const rowT = pad + inner / 4
  const rowB = size - pad - inner / 4
  // 印文自右向左、自上而下
  ctx.fillText(chars[0], colR, rowT)
  ctx.fillText(chars[1], colR, rowB)
  ctx.fillText(chars[2], colL, rowT)
  ctx.fillText(chars[3], colL, rowB)
  ctx.restore()
}

function drawMiniSeal(ctx, x, y, size, ch) {
  ctx.save()
  ctx.translate(x + size / 2, y + size / 2)
  ctx.rotate((-1.5 * Math.PI) / 180)
  ctx.translate(-size / 2, -size / 2)
  const g = ctx.createLinearGradient(0, 0, size, size)
  g.addColorStop(0, '#C8482F')
  g.addColorStop(0.5, '#BD3B2A')
  g.addColorStop(1, '#8E2C1F')
  ctx.fillStyle = g
  roundRect(ctx, 0, 0, size, size, 2.5)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,236,214,0.32)'
  ctx.lineWidth = 1
  roundRect(ctx, 0.5, 0.5, size - 1, size - 1, 2.5)
  ctx.stroke()
  ctx.fillStyle = '#F8EEDF'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 ${Math.round(size * 0.62)}px ${F_BOLD}`
  ctx.fillText(ch, size / 2, size / 2 + size * 0.02)
  ctx.restore()
}

function hairline(ctx, x1, y, x2, color = INK_LINE) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x1, y + 0.5)
  ctx.lineTo(x2, y + 0.5)
  ctx.stroke()
  ctx.restore()
}

/**
 * 把作品卡画进 canvas（设计稿 800 × 1120，按 2 倍输出 1600 × 2240）。
 * verse: { a, b } 题句两列（竖排，右为上句、左为下句）。
 */
export async function renderWorkCard(canvas, { work, name, serial, verse = null }) {
  await ensureCardFonts()
  const S = 2
  const W = CARD_W
  const H = CARD_H
  canvas.width = W * S
  canvas.height = H * S
  const ctx = canvas.getContext('2d')
  ctx.setTransform(S, 0, 0, S, 0, 0)
  ctx.clearRect(0, 0, W, H)

  /* —— 底：米白丝纸、暖光、经线细纹 —— */
  let g = ctx.createLinearGradient(0, 0, W * 0.5, H)
  g.addColorStop(0, '#F5F0E5')
  g.addColorStop(0.5, '#EDE6D6')
  g.addColorStop(1, '#E3DAC6')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  const rg = ctx.createRadialGradient(W * 0.22, H * 0.08, 0, W * 0.22, H * 0.08, W * 0.95)
  rg.addColorStop(0, 'rgba(255,252,244,0.8)')
  rg.addColorStop(0.5, 'rgba(255,250,238,0.14)')
  rg.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = rg
  ctx.fillRect(0, 0, W, H)

  g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, 'rgba(110,86,52,0)')
  g.addColorStop(0.62, 'rgba(110,86,52,0)')
  g.addColorStop(1, 'rgba(110,86,52,0.12)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(27,36,33,0.045)'
  ctx.lineWidth = 1
  for (let x = 20; x < W; x += 40) {
    ctx.beginPath()
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, H)
    ctx.stroke()
  }

  /* —— 边框与角花 —— */
  ctx.strokeStyle = GOLD_LINE
  ctx.lineWidth = 1
  ctx.strokeRect(34.5, 34.5, W - 69, H - 69)
  ctx.strokeStyle = INK_LINE
  ctx.strokeRect(42.5, 42.5, W - 85, H - 85)
  ctx.strokeStyle = GOLD
  ctx.lineWidth = 1.4
  const c0 = 42.5
  const c1 = W - 42.5
  const c2 = H - 42.5
  const tick = 14
  const corners = [
    [c0, c0, 1, 1],
    [c1, c0, -1, 1],
    [c0, c2, 1, -1],
    [c1, c2, -1, -1],
  ]
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath()
    ctx.moveTo(cx + dx * tick, cy)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx, cy + dy * tick)
    ctx.stroke()
  }

  /* —— 页眉：印、字标、档案标记 —— */
  drawSeal(ctx, 64, 62, 46)
  trackedText(ctx, '经纬之间', 124, 86, { font: `400 26px ${F_MAIN}`, fill: INK, tracking: 4 })
  trackedText(ctx, 'Between Warp & Weft', 125, 108, {
    font: `500 17px ${F_LATIN}`,
    fill: INK_SOFT,
    tracking: 1.6,
  })
  trackedText(ctx, '缂丝数字织造 · 作品档案', W - 64, 88, {
    font: `400 12.5px ${F_MAIN}`,
    fill: INK_FAINT,
    tracking: 2.4,
    align: 'right',
  })
  hairline(ctx, 64, 138, W - 64)
  ctx.fillStyle = GOLD
  ctx.fillRect(64, 136.6, 28, 1.8)

  /* —— 主区：织片（直接落在卡面上，不另加装裱框） —— */
  const MX = 64
  const MY = 168
  const MW = 480
  const MH = 559
  const PW = 432
  const PH = 511
  const PX = MX + (MW - PW) / 2 // 88
  const PY = MY + (MH - PH) / 2 // 192

  // 落影 + 暖白衬底（只托出织片的厚度，不构成边框）
  ctx.save()
  ctx.shadowColor = 'rgba(64,48,22,0.36)'
  ctx.shadowBlur = 26
  ctx.shadowOffsetY = 12
  ctx.fillStyle = '#EFE8D8'
  ctx.fillRect(PX, PY, PW, PH)
  ctx.restore()

  // 织片（逐丝线纹理）
  const tex = getPieceTexture(work, PW * 2, Math.round((PW * 2 * PH) / PW))
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(tex, PX, PY, PW, PH)

  // 织片四边极浅的内阴影，让它有嵌在纸面上的厚实感
  const edge = (x0, y0, x1, y1, rx, ry, rw, rh) => {
    const eg = ctx.createLinearGradient(x0, y0, x1, y1)
    eg.addColorStop(0, 'rgba(0,0,0,0.3)')
    eg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = eg
    ctx.fillRect(rx, ry, rw, rh)
  }
  edge(PX, PY, PX, PY + 14, PX, PY, PW, 14)
  edge(PX, PY, PX + 12, PY, PX, PY, 12, PH)
  edge(PX, PY + PH, PX, PY + PH - 12, PX, PY + PH - 12, PW, 12)
  edge(PX + PW, PY, PX + PW - 10, PY, PX + PW - 10, PY, 10, PH)
  ctx.strokeStyle = 'rgba(27,36,33,0.55)'
  ctx.lineWidth = 1
  ctx.strokeRect(PX + 0.5, PY + 0.5, PW - 1, PH - 1)
  ctx.strokeStyle = 'rgba(165,127,53,0.5)'
  ctx.strokeRect(PX - 4.5, PY - 4.5, PW + 9, PH + 9)

  // 织片下的两行小注
  const capY = PY + PH + 32
  trackedText(ctx, '缂丝小样 · 240 经 × 285 纬', MX + 2, capY, {
    font: `400 12.5px ${F_MAIN}`,
    fill: INK_FAINT,
    tracking: 1.8,
  })
  trackedText(ctx, `${work.segments} 梭 · 换梭 ${work.exchangeCount} 次`, MX + MW - 2, capY, {
    font: `400 12.5px ${F_MAIN}`,
    fill: INK_FAINT,
    tracking: 1.6,
    align: 'right',
  })

  /* —— 右栏：竖排题句、竖排题名与朱印 —— */
  const ruleX = 574.5
  ctx.strokeStyle = 'rgba(165,127,53,0.5)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(ruleX, MY)
  ctx.lineTo(ruleX, capY - 8)
  ctx.stroke()

  // 题句两列：上句在右、下句在左，自右向左读
  if (verse && (verse.a || verse.b)) {
    const vTop = MY + 50
    const vStep = 26.5
    const vSize = 18.5
    const vFont = `400 ${vSize}px ${F_NARR}`
    if (verse.a) verticalText(ctx, verse.a, 622, vTop, { font: vFont, fill: INK_SOFT, step: vStep, size: vSize })
    if (verse.b) verticalText(ctx, verse.b, 597, vTop, { font: vFont, fill: INK_SOFT, step: vStep, size: vSize })
  }

  const titleCx = 668
  const titleChars = Array.from((name || '无名').trim() || '无名').slice(0, 10)
  const stepT = 48
  const sizeT = 40
  const topT = MY + 44
  verticalText(ctx, titleChars.join(''), titleCx, topT, {
    font: `400 ${sizeT}px ${F_MAIN}`,
    fill: INK,
    step: stepT,
    size: sizeT,
  })
  const titleEnd = topT + titleChars.length * stepT
  const sealSize = 34
  drawMiniSeal(ctx, titleCx - sealSize / 2, Math.min(titleEnd + 12, PY + PH - sealSize - 4), sealSize, '缂')

  /* —— 档案条目 —— */
  const labelY = 806
  const valueY = 842
  const cols = [64, 214, 364, 514]
  const labelStyle = { font: `400 11.5px ${F_MAIN}`, fill: INK_FAINT, tracking: 3 }
  const valueStyle = { font: `400 19px ${F_MAIN}`, fill: INK, tracking: 2 }
  trackedText(ctx, '主题', cols[0], labelY, labelStyle)
  trackedText(ctx, work.motifName || '', cols[0], valueY, valueStyle)
  trackedText(ctx, '构图', cols[1], labelY, labelStyle)
  trackedText(ctx, work.compName || '', cols[1], valueY, valueStyle)
  trackedText(ctx, '套色', cols[2], labelY, labelStyle)
  trackedText(ctx, work.schemeName || '', cols[2], valueY, valueStyle)
  trackedText(ctx, '线色', cols[3], labelY, labelStyle)
  const roleNames = ['地', '主', '副', '点']
  for (let i = 0; i < 4; i++) {
    const sx = cols[3] + i * 30
    const sy = valueY - 20
    ctx.fillStyle = work.colors[i] || '#888'
    ctx.fillRect(sx, sy, 22, 22)
    ctx.strokeStyle = 'rgba(27,36,33,0.55)'
    ctx.lineWidth = 1
    ctx.strokeRect(sx + 0.5, sy + 0.5, 21, 21)
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.strokeRect(sx + 1.5, sy + 1.5, 19, 19)
    ctx.save()
    ctx.font = `400 10px ${F_MAIN}`
    ctx.fillStyle = 'rgba(27,36,33,0.46)'
    ctx.textAlign = 'center'
    ctx.fillText(roleNames[i], sx + 11, sy + 36)
    ctx.restore()
  }
  hairline(ctx, 64, 886, W - 64)

  /* —— 创作编号 —— */
  trackedText(ctx, '创作编号', 64, 922, labelStyle)
  const era = ganzhiYear(new Date().getFullYear())
  let cx = 64
  const serBase = valueY + 118
  cx += trackedText(ctx, `${era}年`, cx, serBase, { font: `400 21px ${F_MAIN}`, fill: INK, tracking: 2.4 })
  cx += 14
  cx += trackedText(ctx, '第', cx, serBase, { font: `400 21px ${F_MAIN}`, fill: INK, tracking: 2 })
  cx += 10
  cx += trackedText(ctx, String(serial).padStart(4, '0'), cx, serBase + 2, {
    font: `600 30px ${F_LATIN}`,
    fill: CINNABAR_DEEP,
    tracking: 2,
  })
  cx += 10
  trackedText(ctx, '号', cx, serBase, { font: `400 21px ${F_MAIN}`, fill: INK, tracking: 2 })

  /* —— 页脚 —— */
  hairline(ctx, 64, 1022, W - 64)
  trackedText(ctx, '经纬之间 · 缂丝数字织造', 64, 1050, {
    font: `400 11.5px ${F_MAIN}`,
    fill: INK_FAINT,
    tracking: 2.2,
  })
  trackedText(ctx, 'Between Warp & Weft', W - 64, 1050, {
    font: `500 15px ${F_LATIN}`,
    fill: INK_FAINT,
    tracking: 1.6,
    align: 'right',
  })
}

export function safeFileName(name) {
  return (name || '未题名').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 20) || '未题名'
}
