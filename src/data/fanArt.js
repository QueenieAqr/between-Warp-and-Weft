// 第二课 · 团扇扇面的工笔画稿（原创数字纹样，非历史文物复原）。
// 取意宋元花鸟「莲塘游鲤」一路：暖色缃金丝地，一枝荷花、一片荷叶（带 V 形缺口与放射叶脉）、
// 两尾锦鲤回环而游，点缀浮萍。参考图 reference/团扇.png 只作设计参考，不上站。
// 画稿输出色号（0..10）与明暗图，由 silkTexture 织成正反两面一致的实物感丝面。

import { arcPath, bladePath, circlePath, ellipsePath, place, rasterizeArt } from '../engine/patternArt.js'
import { paintKoi } from './motifArt.js'

const PI = Math.PI
const DEG = PI / 180
const TAU = PI * 2

// 0 地（暖缃丝地）· 1 瓣粉 · 2 瓣深 · 3 朱红 · 4 叶绿 · 5 深绿 · 6 浅绿 · 7 月白 · 8 墨 · 9 缃金 · 10 淡青
export const FAN_PALETTE_HEX = [
  '#C2AC7E',
  '#E29CA8',
  '#BE5E7A',
  '#BE4934',
  '#6F9E88',
  '#2E5A4E',
  '#A9C9B4',
  '#F1EAD8',
  '#2C3937',
  '#DAB667',
  '#8BA6A2',
]

export const FAN_PALETTE = FAN_PALETTE_HEX.map((h) => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
])

function rg(x, y, r, stops) {
  return { radial: [x, y, 0, x, y, Math.max(0.01, r)], stops }
}

function lg(x0, y0, x1, y1, stops) {
  return { linear: [x0, y0, x1, y1], stops }
}

function veins(B, x, y, rotDeg, L, W, { dark = -0.3, light = 0.3, n = 1 } = {}) {
  const mid = new Path2D()
  mid.moveTo(0, -L * 0.1)
  mid.lineTo(0, -L * 0.86)
  B.stroke(place(mid, x, y, rotDeg), dark, 0.34, 0.5)
  for (let i = 1; i <= n; i++) {
    for (const s of [-1, 1]) {
      const f = i / (n + 0.4)
      const p = new Path2D()
      p.moveTo(0, -L * (0.12 + 0.08 * i))
      p.quadraticCurveTo(s * W * 0.5 * f, -L * 0.42, s * W * 0.56 * f, -L * (0.52 + 0.14 * i))
      B.stroke(place(p, x, y, rotDeg), light, 0.3, 0.55)
    }
  }
}

/* —— 荷叶 —— */
function fanLeaf(B, cx, cy, R) {
  const rf = (th) => R * (1 + 0.05 * Math.cos(9 * th + 0.6) + 0.022 * Math.cos(4 * th - 0.4))
  const leaf = new Path2D()
  const N = 160
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * TAU
    const r = rf(th)
    const x = cx + Math.cos(th) * r
    const y = cy + Math.sin(th) * r
    if (i === 0) leaf.moveTo(x, y)
    else leaf.lineTo(x, y)
  }
  leaf.closePath()

  // 叶面：中绿；中心深绿晕、外缘浅绿带
  B.fill(leaf, 4, rg(cx, cy, R * 1.04, [[0, -0.86], [0.26, -0.62], [0.46, -0.16], [0.68, 0.16], [0.84, 0.04], [0.94, 0.28], [1, 0.12]]))
  B.fillSh(leaf, lg(cx - R, cy - R, cx + R, cy + R, [[0, 0.42, 0.5], [0.5, 0, 0], [1, -0.44, 0.5]]))
  // 深色叶心
  const c1 = circlePath(cx, cy, R * 0.38)
  B.fillId(c1, 5)
  B.tint(c1, -0.3, 0.5, 1.4)
  const c2 = circlePath(cx, cy, R * 0.22)
  B.tint(c2, -0.5, 0.55, 1.2)
  // 外缘浅绿带
  B.strokeId(leaf, 6, 2.0, 0.95)
  B.stroke(leaf, -0.5, 0.75, 0.8)

  // 叶脉：九道，自中心放射至波峰（浅绿细线 + 受光）
  for (let k = 0; k < 9; k++) {
    const th = (TAU * k - 0.6) / 9
    const rEnd = rf(th) * 0.88
    const v = new Path2D()
    v.moveTo(cx + Math.cos(th) * 1.8, cy + Math.sin(th) * 1.8)
    v.quadraticCurveTo(cx + Math.cos(th + 0.05) * rEnd * 0.55, cy + Math.sin(th + 0.05) * rEnd * 0.55, cx + Math.cos(th) * rEnd, cy + Math.sin(th) * rEnd)
    B.stroke(v, -0.5, 0.62, 0.5)
    B.strokeId(v, 6, 0.5, 0.95)
    B.stroke(v, 0.58, 0.36, 0.85)
    // 细分脉
    for (const s of [-0.5, 0.5]) {
      const v2 = new Path2D()
      const bx = cx + Math.cos(th) * rEnd * 0.5
      const by = cy + Math.sin(th) * rEnd * 0.5
      v2.moveTo(bx, by)
      v2.lineTo(bx + Math.cos(th + s * 0.55) * rEnd * 0.26, by + Math.sin(th + s * 0.55) * rEnd * 0.26)
      B.stroke(v2, 0.42, 0.3, 0.6)
    }
  }
  // 叶心深色放射
  B.fill(circlePath(cx, cy, 1.5), 8, rg(cx, cy, 2.2, [[0, 0.1], [1, -0.5]]))
  B.tint(circlePath(cx, cy, R * 0.14), -0.6, 0.5, 1.0)

  // 左侧 V 形缺口（露地色）
  const na = 166 * DEG
  const half = 7.5 * DEG
  const notch = new Path2D()
  notch.moveTo(cx, cy)
  notch.lineTo(cx + Math.cos(na - half) * R * 1.3, cy + Math.sin(na - half) * R * 1.3)
  notch.lineTo(cx + Math.cos(na + half) * R * 1.3, cy + Math.sin(na + half) * R * 1.3)
  notch.closePath()
  B.fillId(notch, 0)
  B.fillSh(notch, 0)
  const ne = new Path2D()
  for (const s of [-1, 1]) {
    ne.moveTo(cx + Math.cos(na + s * half) * 2.0, cy + Math.sin(na + s * half) * 2.0)
    ne.lineTo(cx + Math.cos(na + s * half) * rf(na + s * half) * 0.97, cy + Math.sin(na + s * half) * rf(na + s * half) * 0.97)
  }
  B.stroke(ne, -0.55, 0.5, 0.8)
}

/* —— 荷花（含苞微放的侧面，如团扇图） —— */
function fanFlower(B, bx, by) {
  const back = [
    [-58, 12.8, 3.1],
    [-30, 13.8, 3.2],
    [-2, 13.0, 3.2],
    [26, 13.9, 3.2],
    [54, 12.9, 3.1],
  ]
  for (let i = 0; i < back.length; i++) {
    const [a, L, W] = back[i]
    const p = place(bladePath(L, W, { bulge: 0.5, bend: (i - 2) * 0.14 }), bx, by, a)
    B.fill(p, 1, rg(bx, by, L * 1.06, [[0, -0.46], [0.34, -0.2], [0.78, 0.24], [1, 0.44]]))
    B.stroke(p, -0.56, 0.46, 0.9)
    veins(B, bx, by, a, L, W, { dark: -0.34, light: 0.32 })
  }
  const mid = [
    [-44, 11.0, 3.2],
    [-15, 11.8, 3.3],
    [14, 11.2, 3.3],
    [42, 11.0, 3.2],
  ]
  for (let i = 0; i < mid.length; i++) {
    const [a, L, W] = mid[i]
    const p = place(bladePath(L, W, { bulge: 0.54, bend: (i - 1.5) * 0.1 }), bx, by, a)
    B.fill(p, 1, rg(bx, by, L * 1.1, [[0, -0.36], [0.4, -0.08], [0.8, 0.32], [1, 0.5]]))
    B.stroke(p, -0.54, 0.46, 0.9)
    veins(B, bx, by, a, L, W, { dark: -0.32, light: 0.36 })
  }
  const inner = [
    [-28, 8.2, 2.4],
    [0, 8.8, 2.5],
    [27, 8.2, 2.4],
  ]
  for (let i = 0; i < inner.length; i++) {
    const [a, L, W] = inner[i]
    const p = place(bladePath(L, W, { bulge: 0.56, bend: (i - 1) * 0.1 }), bx, by, a)
    B.fill(p, 2, rg(bx, by, L * 1.15, [[0, -0.52], [0.45, -0.16], [0.85, 0.2], [1, 0.34]]))
    B.stroke(p, -0.56, 0.44, 0.9)
    veins(B, bx, by, a, L, W, { dark: -0.36, light: 0.3 })
  }
  // 小莲蓬与花蕊（缃金）
  const px = bx
  const py = by - 1.2
  B.fill(ellipsePath(px, py, 2.0, 1.5, -6), 9, rg(px - 0.4, py - 0.5, 2.6, [[0, 0.42], [1, -0.32]]))
  B.stroke(ellipsePath(px, py, 2.0, 1.5, -6), -0.52, 0.4, 0.85)
  for (const [dx, dy] of [
    [-0.9, -0.1],
    [0.1, -0.5],
    [0.9, 0.0],
    [-0.2, 0.55],
  ]) {
    B.fill(circlePath(px + dx, py + dy, 0.36), 8, 0.4)
  }
}

/* —— 画稿 —— */
function paintFan(B) {
  B.clip('both', circlePath(50, 50, 50.5), () => {
    // 荷叶（左下）
    fanLeaf(B, 33.5, 67.0, 20.8)

    // 荷茎：自叶心微弯上托荷花
    const stem = [32.6, 66, 29.6, 59, 31.8, 52, 31.6, 45.6]
    const sp = (() => {
      const p = new Path2D()
      p.moveTo(stem[0], stem[1])
      p.bezierCurveTo(stem[2], stem[3], stem[4], stem[5], stem[6], stem[7])
      return p
    })()
    B.strokeId(sp, 5, 1.45)
    B.stroke(sp, -0.42, 1.75, 0.85)
    const hp = new Path2D()
    hp.moveTo(stem[0] - 0.45, stem[1])
    hp.bezierCurveTo(stem[2] - 0.45, stem[3], stem[4] - 0.45, stem[5], stem[6] - 0.45, stem[7])
    B.stroke(hp, 0.42, 0.45, 0.8)

    // 荷花
    fanFlower(B, 31.6, 45.8)

    // 上鲤：月白身、朱红首，回身向右下游去
    paintKoi(B, {
      curve: [57.6, 25.4, 66.4, 26.6, 73.6, 32.4, 72.4, 44.6],
      wMax: 6.8,
      bodyRole: 7,
      patchRole: 3,
      tailRole: 7,
      finRole: 7,
      patches: [
        { t: 0.075, off: -0.04, along: 3.1, across: 0.82, role: 3 },
        { t: 0.56, off: 0.3, along: 1.5, across: 0.32, role: 3 },
      ],
      eyeSide: 1,
      eyeRole: 8,
    })

    // 下鲤：朱红身、月白横斑，昂首向右上
    paintKoi(B, {
      curve: [83.4, 57.2, 74.6, 55.4, 66.2, 61.4, 59.2, 69.2],
      wMax: 6.6,
      bodyRole: 3,
      patchRole: 7,
      tailRole: 3,
      finRole: 3,
      bands: [
        { t: 0.2, along: 1.45, across: 0.84, role: 7, skew: 8 },
        { t: 0.43, along: 1.35, across: 0.82, role: 7, skew: 2 },
        { t: 0.66, along: 1.2, across: 0.8, role: 7, skew: -4 },
      ],
      patches: [{ t: 0.9, off: 0.0, along: 1.9, across: 0.5, role: 7 }],
      eyeSide: -1,
      eyeRole: 8,
    })

    // 浮萍小点
    for (const [x, y, r, rot] of [
      [49.5, 13.2, 0.95, -25],
      [52.0, 12.0, 0.65, 10],
      [83.5, 39.6, 0.85, 20],
      [85.6, 41.4, 0.6, -15],
      [76.6, 77.4, 0.9, 30],
      [74.6, 78.6, 0.62, 0],
      [16.5, 27.5, 0.72, -10],
    ]) {
      const p = ellipsePath(x, y, r * 1.25, r * 0.8, rot)
      B.fill(p, 4, rg(x - 0.2, y - 0.2, r * 1.8, [[0, 0.4], [1, -0.24]]))
      B.stroke(p, -0.45, 0.28, 0.6)
    }

    // 淡淡水纹（极浅，只在明暗层）
    for (const [cx, cy, r, a0, a1] of [
      [65.5, 47.5, 11.5, 0.2, 1.05],
      [63, 42, 15.5, 0.35, 0.95],
      [64, 62, 9.5, 3.5, 4.6],
    ]) {
      B.stroke(arcPath(cx, cy, r, PI * a0, PI * a1), 0.16, 0.9, 0.6)
      B.stroke(arcPath(cx, cy, r + 0.5, PI * a0, PI * a1), -0.12, 0.5, 0.4)
    }
  })
}

export const FAN_ART = { cols: 240, rows: 240 }

/**
 * 生成团扇扇面的色格 + 明暗栅格（cols × rows）。
 */
export function buildFanArtwork(cols = 240, rows = 240, keys) {
  return rasterizeFan(paintFan, cols, rows, keys)
}

function rasterizeFan(painter, cols, rows, keys) {
  const SS = 2
  const layer = rasterizeArt(painter, { cols: cols * SS, rows: rows * SS, keys })
  const ids = new Uint8Array(cols * rows)
  const shade = new Float32Array(cols * rows)
  for (let r = 0; r < rows; r++) {
    const ly = Math.floor(((r + 0.5) / rows) * layer.rows)
    for (let c = 0; c < cols; c++) {
      const lx = Math.floor(((c + 0.5) / cols) * layer.cols)
      const idx = ly * layer.cols + lx
      ids[r * cols + c] = layer.ids[idx]
      shade[r * cols + c] = layer.shade[idx]
    }
  }
  return { ids, shade, cols, rows }
}
