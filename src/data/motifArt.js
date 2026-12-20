// 工作台 DIY 纹样的工笔画稿（原创数字纹样，非历史文物复原）。
// 立意参考传统国画花鸟与工笔重彩：牡丹、莲花游鲤、蝶、祥云、折枝花鸟（梨花栖禽）。
// 每个画稿在「宽 100 单位」的美术坐标里作画，色号：0 地 · 1 主色 · 2 副色 · 3 点色；
// 同时画一层明暗图供 silkTexture 做立体打光。经 patternArt 抽样后逐丝线织出。

import {
  arcPath,
  bladePath,
  circlePath,
  cubicAt,
  cubicLinePath,
  ellipsePath,
  place,
  ribbonPath,
  rufflePetalPath,
  serratedLeafPath,
  spiralPath,
} from '../engine/patternArt.js'

const PI = Math.PI
const DEG = PI / 180
const TAU = PI * 2

/* ============ 共用小工具 ============ */

function rg(x, y, r, stops) {
  return { radial: [x, y, 0, x, y, Math.max(0.01, r)], stops }
}

function lg(x0, y0, x1, y1, stops) {
  return { linear: [x0, y0, x1, y1], stops }
}

// 局部坐标（原点为基点，y 向上为负）→ 世界坐标
function toWorld(x, y, rotDeg, s, lx, ly) {
  const a = rotDeg * DEG
  const c = Math.cos(a)
  const sn = Math.sin(a)
  return [x + (lx * c - ly * sn) * s, y + (lx * sn + ly * c) * s]
}

// 花瓣/叶片筋脉
function veins(B, x, y, rotDeg, L, W, { dark = -0.3, light = 0.3, n = 2 } = {}) {
  const mid = new Path2D()
  mid.moveTo(0, -L * 0.1)
  mid.lineTo(0, -L * 0.86)
  B.stroke(place(mid, x, y, rotDeg), dark, 0.36, 0.5)
  for (let i = 1; i <= n; i++) {
    for (const s of [-1, 1]) {
      const f = i / (n + 0.4)
      const p = new Path2D()
      p.moveTo(0, -L * (0.1 + 0.08 * i))
      p.quadraticCurveTo(s * W * 0.52 * f, -L * 0.42, s * W * 0.58 * f, -L * (0.52 + 0.14 * i))
      B.stroke(place(p, x, y, rotDeg), light, 0.32, 0.55)
    }
  }
}

// 枝干（带高光的渐细带）
function branch(B, pts, w0, w1, { role = 2, tone = -0.36, outline = -0.74, hi = 0.32, steps = 26, ease = 0.8 } = {}) {
  const wf = (t) => w1 + (w0 - w1) * Math.pow(1 - t, ease)
  const path = ribbonPath(pts, wf, steps)
  B.fill(path, role, tone)
  B.stroke(path, outline, 0.5, 0.8)
  if (hi) {
    const hp = ribbonPath(
      [pts[0] - 0.36, pts[1] - 0.42, pts[2] - 0.36, pts[3] - 0.42, pts[4] - 0.36, pts[5] - 0.42, pts[6] - 0.36, pts[7] - 0.42],
      (t) => wf(t) * 0.24,
      steps
    )
    B.tint(hp, hi, 0.8)
  }
  return path
}

/* ============ 一、牡丹 ============ */

// 沿左上→右下方向的柔和明暗叠加（让平涂的色块有受光面与背光面）
function lightTint(B, path, cx, cy, r, a = 0.5) {
  B.fillSh(path, lg(cx - r, cy - r, cx + r, cy + r, [[0, 0.46, a], [0.55, 0, 0], [1, -0.46, a]]))
}

function peonyLeaf(B, x, y, rotDeg, s = 1) {
  // 叶柄
  const pet = new Path2D()
  pet.moveTo(0, 2.2)
  pet.quadraticCurveTo(-0.7, -3.0, 0, -8.2)
  B.strokeId(place(pet, x, y, rotDeg, s), 2, 1.15)
  B.stroke(place(pet, x, y, rotDeg, s), -0.5, 1.55, 0.9)
  B.stroke(place(pet, x, y, rotDeg, s), 0.12, 0.42, 0.65)

  const specs = [
    // [本地基点 y, 本地角, 长, 半宽, 弯]
    [-8.0, 0, 12.8, 3.6, 0],
    [-6.8, 46, 10.8, 3.1, 0.22],
    [-6.8, -46, 10.8, 3.1, -0.22],
    [-4.6, 86, 8.6, 2.6, 0.24],
    [-4.6, -86, 8.6, 2.6, -0.24],
  ]
  for (let i = 0; i < specs.length; i++) {
    const [ly, lr, L, W, bend] = specs[i]
    const [wx, wy] = toWorld(x, y, rotDeg, s, 0, ly)
    const rot = rotDeg + lr
    const lp = serratedLeafPath(L, W, { teeth: 4, bend, depth: 0.28 })
    const leaf = place(lp, wx, wy, rot, s)
    const [tx, ty] = toWorld(wx, wy, rot, s, bend * W * 0.8, -L)
    const [mcx, mcy] = toWorld(wx, wy, rot, s, bend * W * 0.25, -L * 0.48)
    B.fill(leaf, 2, lg(wx, wy, tx, ty, [[0, -0.56], [0.45, -0.22], [1, 0.16]]))
    lightTint(B, leaf, mcx, mcy, L * 0.5 * s, 0.55)
    B.stroke(leaf, -0.52, 0.46, 0.85)
    // 主脉与侧脉
    const rib = new Path2D()
    rib.moveTo(0, -L * 0.06)
    rib.quadraticCurveTo(bend * W * 0.3, -L * 0.5, bend * W * 0.74, -L * 0.9)
    B.stroke(place(rib, wx, wy, rot, s), 0.42, 0.42, 0.8)
    for (const d of [-1, 1]) {
      for (let k = 1; k <= 3; k++) {
        const t = 0.2 + k * 0.2
        const v = new Path2D()
        v.moveTo(bend * W * 0.74 * t * t * 0.8, -L * t)
        v.quadraticCurveTo(d * W * 0.32, -L * (t + 0.04), d * W * 0.5, -L * (t + 0.1))
        B.stroke(place(v, wx, wy, rot, s), 0.26, 0.28, 0.6)
      }
    }
  }
}

function paintPeony(B) {
  const cx = 47.5
  const cy = 45

  // 枝干（自左下斜出，分一小枝托花苞）
  branch(B, [3, 121, 12, 105, 22, 95, 36, 74], 3.3, 2.0)
  branch(B, [25, 91, 42, 85, 64, 63, 78, 43], 1.7, 0.8)

  // 叶（衬在花后）
  peonyLeaf(B, 16, 102, -52, 1.02)
  peonyLeaf(B, 33, 87, -118, 0.92)
  peonyLeaf(B, 50, 79, 112, 0.98)
  peonyLeaf(B, 67, 61, 58, 0.92)
  peonyLeaf(B, 29, 68, -68, 0.84)

  // 花苞（点色）：圆润的花苞 + 副色萼片
  const budX = 82.5
  const budY = 33
  for (const a of [-42, 34]) {
    const sep = place(bladePath(9.5, 3.1, { bulge: 0.6, bend: a > 0 ? 0.3 : -0.3 }), budX + 0.8, budY + 3.4, 22 + a)
    B.fill(sep, 2, lg(budX, budY + 4, budX + 2, budY - 6, [[0, -0.4], [1, 0.1]]))
    B.stroke(sep, -0.55, 0.42, 0.8)
  }
  const bud = place(bladePath(12.6, 5.6, { bulge: 0.74, bend: 0.12, tipW: 2.2 }), budX, budY + 3.2, 24)
  B.fill(bud, 3, lg(budX, budY + 4, budX + 5, budY - 9, [[0, -0.44], [0.55, -0.05], [1, 0.42]]))
  B.stroke(bud, -0.55, 0.5, 0.9)
  veins(B, budX, budY + 3.2, 24, 12, 5, { dark: -0.32, light: 0.25, n: 1 })

  // 花萼（副色），衬在花底
  for (const a of [140, 168, 196, 222]) {
    const sep = place(bladePath(13, 4.6, { bulge: 0.55, bend: (a - 180) * 0.006 }), cx, cy + 2, a)
    B.fill(sep, 2, lg(cx, cy, cx, cy + 14, [[0, -0.42], [1, 0.02]]))
    B.stroke(sep, -0.55, 0.46, 0.85)
  }

  // 外层大瓣（主色）：八瓣环列，瓣端三起波浪
  const outer = [-166, -122, -78, -34, 10, 56, 102, 148]
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i] + (i % 2 ? 3 : -2)
    const L = 25.5 + (i % 3) * 1.3
    const W = 12.6 + (i % 2) * 1.0
    const p = place(rufflePetalPath(L, W, { bend: (i % 2 ? 1 : -1) * 0.16, lobes: 3 }), cx, cy, a)
    B.fill(p, 1, rg(cx, cy, L * 1.06, [[0, -0.46], [0.42, -0.16], [0.82, 0.24], [1, 0.42]]))
    B.stroke(p, -0.55, 0.5, 0.82)
    veins(B, cx, cy, a, L, W, { dark: -0.34, light: 0.3, n: 2 })
  }

  // 中层瓣：六瓣，略浅
  const mid = [-148, -90, -32, 26, 84, 142]
  for (let i = 0; i < mid.length; i++) {
    const a = mid[i] + (i % 2 ? 4 : -3)
    const L = 18.2 + (i % 2) * 1.1
    const W = 9.6
    const p = place(rufflePetalPath(L, W, { bend: (i % 2 ? -1 : 1) * 0.14, lobes: 3 }), cx, cy, a)
    B.fill(p, 1, rg(cx, cy, L * 1.1, [[0, -0.32], [0.5, 0.02], [0.86, 0.36], [1, 0.48]]))
    B.stroke(p, -0.52, 0.5, 0.82)
    veins(B, cx, cy, a, L, W, { dark: -0.3, light: 0.34, n: 1 })
  }

  // 内层瓣（点色）：五瓣，围住花心
  const inner = [-118, -48, 20, 90, 162]
  for (let i = 0; i < inner.length; i++) {
    const a = inner[i] + (i % 2 ? 4 : -4)
    const L = 12.4 + (i % 2) * 0.8
    const W = 6.6
    const p = place(rufflePetalPath(L, W, { bend: (i % 2 ? 1 : -1) * 0.12, lobes: 3 }), cx, cy, a)
    B.fill(p, 3, rg(cx, cy, L * 1.12, [[0, -0.5], [0.45, -0.12], [0.85, 0.22], [1, 0.34]]))
    B.stroke(p, -0.55, 0.48, 0.85)
    veins(B, cx, cy, a, L, W, { dark: -0.34, light: 0.3, n: 1 })
  }

  // 花心：点色花托 + 主色花蕊
  const disc = circlePath(cx, cy, 4.4)
  B.fill(disc, 3, rg(cx - 0.8, cy - 0.8, 5.6, [[0, -0.08], [1, -0.66]]))
  B.stroke(circlePath(cx, cy, 4.6), -0.5, 0.45, 0.8)
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399 + 0.6
    const r = 1.4 + 3.0 * Math.sqrt((i + 0.5) / 18)
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    B.fill(circlePath(x, y, 0.88), 1, rg(x - 0.28, y - 0.28, 1.15, [[0, 0.66], [1, 0.08]]))
  }
  B.fill(circlePath(cx, cy, 1.05), 1, rg(cx - 0.3, cy - 0.3, 1.4, [[0, 0.56], [1, -0.16]]))

  // 蝶（点色小蝶，落在花右上）
  tinyButterfly(B, 76, 24, 0.62, 24)
}

// 小蝶：给牡丹 / 折枝作点缀（主色翅、点色斑）
function tinyButterfly(B, x, y, s = 1, rot = 0) {
  const a = rot * DEG
  const c = Math.cos(a)
  const sn = Math.sin(a)
  for (const side of [-1, 1]) {
    const wingU = new Path2D()
    wingU.moveTo(0, 0)
    wingU.bezierCurveTo(side * 4, -11, side * 12, -13, side * 12.5, -6)
    wingU.bezierCurveTo(side * 12, -1, side * 6, 2, 0, 1)
    wingU.closePath()
    const wingL = new Path2D()
    wingL.moveTo(0, 1)
    wingL.bezierCurveTo(side * 7, 2, side * 10, 8, side * 6, 11)
    wingL.bezierCurveTo(side * 3, 11, side * 1, 6, 0, 2)
    wingL.closePath()
    const placeT = (p) => {
      const m = new DOMMatrix().translate(x, y).rotate(rot).scale(s, s)
      const out = new Path2D()
      out.addPath(p, m)
      return out
    }
    const wu = placeT(wingU)
    const wl = placeT(wingL)
    B.fill(wu, 1, rg(x, y, 15 * s, [[0, -0.25], [0.6, 0.15], [1, 0.4]]))
    B.stroke(wu, -0.55, 0.42, 0.85)
    B.fill(wl, 1, rg(x, y, 12 * s, [[0, -0.2], [1, 0.35]]))
    B.stroke(wl, -0.55, 0.42, 0.85)
    const sx = side * 9.2 * s
    const sy = -6.6 * s
    const dx = x + sx * c - sy * sn
    const dy = y + sx * sn + sy * c
    B.fill(circlePath(dx, dy, 1.7 * s), 3, rg(dx - 0.4, dy - 0.4, 2.2, [[0, 0.4], [1, -0.1]]))
  }
  const body = new Path2D()
  body.moveTo(0, -4.2)
  body.lineTo(0, 4.6)
  B.strokeId(place(body, x, y, rot, s), 2, 1.5)
  B.stroke(place(body, x, y, rot, s), -0.5, 1.7, 0.8)
}

/* ============ 二、莲花游鲤 ============ */

function lotusFlower(B, bx, by, s = 1) {
  const back = [
    [-82, 21.5, 5.3],
    [-50, 23.5, 5.6],
    [-18, 22.5, 5.5],
    [14, 23.8, 5.6],
    [46, 21.5, 5.3],
  ]
  for (let i = 0; i < back.length; i++) {
    const [a, L, W] = back[i]
    const p = place(bladePath(L * s, W * s, { bulge: 0.5, bend: (i - 2) * 0.14 }), bx, by, a)
    B.fill(p, 1, rg(bx, by, L * s * 1.06, [[0, -0.46], [0.34, -0.17], [0.78, 0.26], [1, 0.46]]))
    B.stroke(p, -0.58, 0.5, 0.9)
    veins(B, bx, by, a, L * s, W * s, { dark: -0.36, light: 0.32, n: 1 })
  }
  const mid = [
    [-66, 17.6, 5.6],
    [-33, 18.4, 5.8],
    [0, 17.4, 5.7],
    [32, 18.6, 5.8],
  ]
  for (let i = 0; i < mid.length; i++) {
    const [a, L, W] = mid[i]
    const p = place(bladePath(L * s, W * s, { bulge: 0.54, bend: (i - 1.5) * 0.1 }), bx, by, a)
    B.fill(p, 1, rg(bx, by, L * s * 1.1, [[0, -0.34], [0.4, -0.02], [0.8, 0.34], [1, 0.5]]))
    B.stroke(p, -0.55, 0.5, 0.9)
    veins(B, bx, by, a, L * s, W * s, { dark: -0.34, light: 0.36, n: 1 })
  }
  // 内瓣（点色）
  const inner = [
    [-45, 12.6, 4.3],
    [-13, 13.4, 4.5],
    [17, 12.8, 4.4],
  ]
  for (let i = 0; i < inner.length; i++) {
    const [a, L, W] = inner[i]
    const p = place(bladePath(L * s, W * s, { bulge: 0.56, bend: (i - 1) * 0.1 }), bx, by, a)
    B.fill(p, 3, rg(bx, by, L * s * 1.15, [[0, -0.52], [0.45, -0.14], [0.85, 0.22], [1, 0.36]]))
    B.stroke(p, -0.56, 0.48, 0.9)
    veins(B, bx, by, a, L * s, W * s, { dark: -0.36, light: 0.3, n: 1 })
  }
  // 莲蓬（副色）与莲子
  const px = bx
  const py = by - 2.4 * s
  B.fill(ellipsePath(px, py, 3.1 * s, 2.3 * s, -8), 2, rg(px - 0.6, py - 0.8, 4 * s, [[0, 0.3], [1, -0.4]]))
  B.stroke(ellipsePath(px, py, 3.1 * s, 2.3 * s, -8), -0.55, 0.44, 0.85)
  for (let i = 0; i < 5; i++) {
    const a = i * 1.256 + 0.3
    const dx = px + Math.cos(a) * 1.5 * s
    const dy = py + Math.sin(a) * 0.95 * s
    B.fill(circlePath(dx, dy, 0.44 * s), 3, 0.5)
  }
}

function lotusBud(B, bx, by) {
  for (const a of [-30, 28]) {
    const sep = place(bladePath(8.2, 2.5, { bulge: 0.55, bend: a > 0 ? 0.3 : -0.3 }), bx, by + 1.4, 14 + a)
    B.fill(sep, 2, lg(bx, by + 2, bx, by - 6, [[0, -0.42], [1, 0.05]]))
    B.stroke(sep, -0.55, 0.42, 0.85)
  }
  const outer = place(bladePath(12.2, 4.5, { bulge: 0.62, bend: 0.08 }), bx, by + 1.2, 14)
  B.fill(outer, 1, lg(bx, by + 2, bx + 3, by - 11, [[0, -0.42], [0.5, -0.04], [1, 0.44]]))
  B.stroke(outer, -0.56, 0.5, 0.9)
  veins(B, bx, by + 1.2, 14, 12, 4.5, { dark: -0.34, light: 0.3, n: 1 })
  const inner = place(bladePath(9.6, 2.6, { bulge: 0.56, bend: 0.06 }), bx + 0.8, by + 0.8, 18)
  B.fill(inner, 3, lg(bx, by + 1, bx + 3, by - 10, [[0, -0.46], [1, 0.34]]))
  B.stroke(inner, -0.5, 0.42, 0.85)
}

function lotusLeaf(B, cx, cy, R) {
  // 波浪起伏的叶缘
  const rf = (th) => R * (1 + 0.05 * Math.cos(9 * th + 0.6) + 0.022 * Math.cos(4 * th - 0.4))
  const leaf = new Path2D()
  const N = 150
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * TAU
    const r = rf(th)
    const x = cx + Math.cos(th) * r
    const y = cy + Math.sin(th) * r
    if (i === 0) leaf.moveTo(x, y)
    else leaf.lineTo(x, y)
  }
  leaf.closePath()
  B.fill(
    leaf,
    2,
    rg(cx, cy, R * 1.04, [
      [0, -0.95],
      [0.11, -0.82],
      [0.26, -0.56],
      [0.5, -0.08],
      [0.68, 0.14],
      [0.82, -0.04],
      [0.9, 0.22],
      [1, 0.04],
    ])
  )
  lightTint(B, leaf, cx, cy, R * 0.92, 0.6)
  B.stroke(leaf, -0.64, 0.8, 0.85)

  // 叶脉：自中心向九道波峰放射
  for (let k = 0; k < 9; k++) {
    const th = (TAU * k - 0.6) / 9
    const rEnd = rf(th) * 0.86
    const bend = 0.05
    const v = new Path2D()
    v.moveTo(cx + Math.cos(th) * 2.4, cy + Math.sin(th) * 2.4)
    const mx = cx + Math.cos(th + bend) * rEnd * 0.55
    const my = cy + Math.sin(th + bend) * rEnd * 0.55
    v.quadraticCurveTo(mx, my, cx + Math.cos(th) * rEnd, cy + Math.sin(th) * rEnd)
    B.stroke(v, -0.45, 0.62, 0.5)
    const v2 = new Path2D()
    v2.moveTo(cx + Math.cos(th) * 2.4 - 0.3, cy + Math.sin(th) * 2.4 - 0.3)
    v2.quadraticCurveTo(mx - 0.3, my - 0.35, cx + Math.cos(th) * rEnd - 0.25, cy + Math.sin(th) * rEnd - 0.3)
    B.stroke(v2, 0.56, 0.52, 0.95)
  }
  // 叶心深色旋晕
  B.tint(circlePath(cx, cy, R * 0.16), -0.62, 0.55, 1.2)
  B.tint(circlePath(cx, cy, 2.6), -0.7, 0.85)

  // 左下 V 形缺口（露出地色）
  const na = 170 * DEG
  const half = 8.5 * DEG
  const notch = new Path2D()
  notch.moveTo(cx, cy)
  notch.lineTo(cx + Math.cos(na - half) * R * 1.2, cy + Math.sin(na - half) * R * 1.2)
  notch.lineTo(cx + Math.cos(na + half) * R * 1.2, cy + Math.sin(na + half) * R * 1.2)
  notch.closePath()
  B.fillId(notch, 0)
  B.fillSh(notch, 0)
  const ne = new Path2D()
  ne.moveTo(cx + Math.cos(na - half) * 2.6, cy + Math.sin(na - half) * 2.6)
  ne.lineTo(cx + Math.cos(na - half) * rf(na - half) * 0.97, cy + Math.sin(na - half) * rf(na - half) * 0.97)
  ne.moveTo(cx + Math.cos(na + half) * 2.6, cy + Math.sin(na + half) * 2.6)
  ne.lineTo(cx + Math.cos(na + half) * rf(na + half) * 0.97, cy + Math.sin(na + half) * rf(na + half) * 0.97)
  B.stroke(ne, -0.55, 0.5, 0.8)
}

// 锦鲤：沿三次贝塞尔中心线成鱼身，带斑纹、鳍、尾、鳞纹
function paintKoi(B, o) {
  const {
    curve,
    wMax,
    bodyRole,
    patchRole,
    tailRole = bodyRole,
    finRole = bodyRole,
    patches = [],
    bands = [],
    scales = true,
    eyeSide = 1,
    eyeRole = patchRole,
    outlines = true,
  } = o
  const wf = (t) => {
    if (t < 0.16) return wMax * (0.58 + 0.42 * Math.sin((t / 0.16) * PI * 0.5))
    if (t < 0.42) return wMax
    const k = (t - 0.42) / 0.58
    return wMax * Math.max(0.12, 1 - 0.88 * Math.pow(k, 1.32))
  }
  const tb = cubicAt(curve, 1)
  const tailPhi = Math.atan2(tb.ty, tb.tx)
  const lightSide = 0.6 * tb.ty - 0.7 * tb.tx > 0 ? 1 : -1

  // 尾鳍：两片飘动的长鳍，顺势向后舒展
  const tailAngles = [tailPhi + 24 * DEG, tailPhi - 16 * DEG]
  for (let i = 0; i < 2; i++) {
    const L = (18.5 - i * 2.4) * (wMax / 11)
    const W = 3.3 * (wMax / 11)
    const tp = place(bladePath(L, W, { bulge: 0.56, bend: i === 0 ? 0.42 : -0.36 }), tb.x, tb.y, tailAngles[i] / DEG + 90)
    const [ex, ey] = [tb.x + Math.cos(tailAngles[i]) * L, tb.y + Math.sin(tailAngles[i]) * L]
    B.fill(tp, tailRole, lg(tb.x, tb.y, ex, ey, [[0, -0.2], [0.5, 0.12], [1, 0.36]]))
    B.stroke(tp, -0.58, 0.5, 0.85)
    // 鳍条
    for (let k = -1; k <= 1; k++) {
      const rp = new Path2D()
      rp.moveTo(0, -L * 0.06)
      rp.quadraticCurveTo(k * W * 0.5, -L * 0.5, k * W * 0.66, -L * 0.9)
      B.stroke(place(rp, tb.x, tb.y, tailAngles[i] / DEG + 90), k === 0 ? 0.34 : -0.36, 0.36, 0.55)
    }
  }

  // 胸鳍与背鳍（衬在身后，向后收拢）
  const finSpecs = [
    { t: 0.16, side: eyeSide, ang: 56, L: 10.6, W: 1.85 },
    { t: 0.16, side: -eyeSide, ang: 56, L: 9.8, W: 1.75 },
    { t: 0.42, side: -eyeSide, ang: 30, L: 8.6, W: 1.7 },
  ]
  for (const fs of finSpecs) {
    const q = cubicAt(curve, fs.t)
    const w = wf(fs.t)
    const bx = q.x + q.nx * fs.side * w * 0.6
    const by = q.y + q.ny * fs.side * w * 0.6
    const dir = Math.atan2(q.ty, q.tx) + fs.side * fs.ang * DEG
    const fp = place(
      bladePath(fs.L * (wMax / 11), fs.W * (wMax / 11), { bulge: 0.5, bend: fs.side * 0.5 }),
      bx,
      by,
      dir / DEG + 90
    )
    const ex = bx + Math.cos(dir) * fs.L
    const ey = by + Math.sin(dir) * fs.L
    B.fill(fp, finRole, lg(bx, by, ex, ey, [[0, -0.2], [0.55, 0.14], [1, 0.38]]))
    B.stroke(fp, -0.56, 0.46, 0.85)
    for (let k = -1; k <= 1; k++) {
      const rp = new Path2D()
      rp.moveTo(0, -fs.L * 0.08)
      rp.quadraticCurveTo(k * fs.W * 0.34, -fs.L * 0.48, k * fs.W * 0.46, -fs.L * 0.84)
      B.stroke(place(rp, bx, by, dir / DEG + 90), -0.34, 0.32, 0.5)
    }
  }

  // 鱼身
  const body = ribbonPath(curve, wf, 34)
  const c0 = cubicAt(curve, 0)
  B.fill(body, bodyRole, lg(c0.x, c0.y, tb.x, tb.y, [[0, 0.2], [0.5, 0.06], [1, -0.16]]))

  // 鱼身内：受光高光带 / 背光暗带 / 斑纹 / 鳞
  const hl = ribbonPath(curve, (t) => wf(t) * 0.4, 30)
  B.clip('sh', body, (ctx) => {
    ctx.save()
    ctx.translate(lightSide * wMax * 0.22, lightSide * wMax * 0.18)
    ctx.fillStyle = 'rgba(255,255,255,0.42)'
    ctx.fill(hl)
    ctx.restore()
    ctx.save()
    ctx.translate(-lightSide * wMax * 0.26, -lightSide * wMax * 0.2)
    ctx.fillStyle = 'rgba(0,0,0,0.36)'
    ctx.fill(hl)
    ctx.restore()
  })

  // 斑纹
  B.clip('id', body, () => {
    for (const p of patches) {
      const q = cubicAt(curve, p.t)
      const w = wf(p.t)
      const cx = q.x + q.nx * (p.off || 0) * w
      const cy = q.y + q.ny * (p.off || 0) * w
      B.fillId(ellipsePath(cx, cy, p.along || 4, (p.across || 0.7) * w, q.ang / DEG), p.role ?? patchRole)
    }
    for (const b of bands) {
      const q = cubicAt(curve, b.t)
      const w = wf(b.t)
      B.fillId(ellipsePath(q.x, q.y, b.along || 1.7, (b.across || 0.86) * w, q.ang / DEG + (b.skew || 8)), b.role ?? patchRole)
    }
  })
  B.clip('sh', body, (ctx) => {
    for (const p of patches) {
      const q = cubicAt(curve, p.t)
      const w = wf(p.t)
      const cx = q.x + q.nx * (p.off || 0) * w
      const cy = q.y + q.ny * (p.off || 0) * w
      const g = ctx.createRadialGradient(cx - 1, cy - 1, 0, cx, cy, Math.max(3, (p.along || 4) * 1.3))
      g.addColorStop(0, 'rgb(196,196,196)')
      g.addColorStop(0.6, 'rgb(140,140,140)')
      g.addColorStop(1, 'rgb(104,104,104)')
      ctx.fillStyle = g
      ctx.fill(ellipsePath(cx, cy, p.along || 4, (p.across || 0.7) * w, q.ang / DEG))
    }
    for (const b of bands) {
      const q = cubicAt(curve, b.t)
      const w = wf(b.t)
      const g = ctx.createLinearGradient(q.x - w, q.y - w, q.x + w, q.y + w)
      g.addColorStop(0, 'rgb(178,178,178)')
      g.addColorStop(0.5, 'rgb(132,132,132)')
      g.addColorStop(1, 'rgb(100,100,100)')
      ctx.fillStyle = g
      ctx.fill(ellipsePath(q.x, q.y, b.along || 1.7, (b.across || 0.86) * w, q.ang / DEG + (b.skew || 8)))
    }
    if (scales) {
      ctx.lineCap = 'round'
      for (let t = 0.3; t < 0.85; t += 0.052) {
        const q = cubicAt(curve, t)
        const w = wf(t)
        for (const pass of [0, 1]) {
          const off = pass === 0 ? 0 : 0.14 * w
          const a = { x: q.x + q.nx * 0.76 * w - q.tx * off + q.tx * (pass ? 0.16 * w : 0), y: q.y + q.ny * 0.76 * w - q.ty * off + q.ty * (pass ? 0.16 * w : 0) }
          const b = { x: q.x - q.nx * 0.76 * w - q.tx * off + q.tx * (pass ? 0.16 * w : 0), y: q.y - q.ny * 0.76 * w - q.ty * off + q.ty * (pass ? 0.16 * w : 0) }
          const cxp = q.x + q.tx * 0.3 * w - q.tx * off
          const cyp = q.y + q.ty * 0.3 * w - q.ty * off
          const pth = new Path2D()
          pth.moveTo(a.x, a.y)
          pth.quadraticCurveTo(cxp, cyp, b.x, b.y)
          ctx.strokeStyle = pass === 0 ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.35)'
          ctx.lineWidth = 0.36
          ctx.stroke(pth)
        }
      }
    }
  })

  if (outlines) B.stroke(body, -0.64, 0.72, 0.9)

  // 眼与嘴
  const qe = cubicAt(curve, 0.068)
  const we = wf(0.068)
  const ex = qe.x + qe.nx * eyeSide * we * 0.28
  const ey = qe.y + qe.ny * eyeSide * we * 0.28
  const er = 0.95 * (wMax / 11)
  B.fillId(circlePath(ex, ey, er), eyeRole)
  B.fillSh(circlePath(ex, ey, er), -0.82)
  B.stroke(circlePath(ex, ey, er * 1.35), 0.55, 0.34, 0.8)
  B.fillSh(circlePath(ex - er * 0.3, ey - er * 0.3, er * 0.34), 0.9)
  // 鳃盖
  const gill = new Path2D()
  const g0 = cubicAt(curve, 0.155)
  gill.moveTo(g0.x + g0.nx * 0.7 * wf(0.155), g0.y + g0.ny * 0.7 * wf(0.155))
  gill.quadraticCurveTo(g0.x + g0.tx * 0.6 * wf(0.155), g0.y + g0.ty * 0.6 * wf(0.155), g0.x - g0.nx * 0.7 * wf(0.155), g0.y - g0.ny * 0.7 * wf(0.155))
  B.clip('sh', body, () => {
    const ctx = B.sh
    ctx.save()
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'
    ctx.lineWidth = 0.4
    ctx.stroke(gill)
    ctx.restore()
  })
}

function paintLotus(B) {
  // 叶
  lotusLeaf(B, 30, 86, 25.5)

  // 茎（叶心→花托；另出一枝托花苞）
  const stem1 = [32, 85, 27.5, 72, 35.5, 57, 32.5, 43]
  branch(B, stem1, 2.0, 1.35, { role: 2, tone: -0.22, outline: -0.6, hi: 0.38 })
  const stem2 = [37, 79, 45, 68, 49, 56, 52.5, 45]
  branch(B, stem2, 1.5, 1.0, { role: 2, tone: -0.22, outline: -0.6, hi: 0.38 })

  // 花与苞
  lotusFlower(B, 32.5, 43.5, 1)
  lotusBud(B, 53, 44.5)

  // 游鲤：自右上回身向下
  paintKoi(B, {
    curve: [80, 51, 84.5, 66, 64, 79, 70.5, 99],
    wMax: 11.6,
    bodyRole: 1,
    patchRole: 3,
    tailRole: 1,
    finRole: 1,
    patches: [
      { t: 0.06, off: -0.05, along: 4.6, across: 0.62 },
      { t: 0.36, off: 0.34, along: 4.4, across: 0.5 },
      { t: 0.62, off: -0.3, along: 3.2, across: 0.42 },
      { t: 0.82, off: 0.2, along: 2.2, across: 0.42 },
    ],
    eyeSide: -1,
    eyeRole: 3,
  })

  // 水纹
  const ripples = [
    [74, 104, 5.5, 0.18, 0.95],
    [74, 104, 10.5, 0.14, 1.02],
    [70.5, 104.5, 15, 0.16, 1.05],
    [17, 111, 6, 0.12, 0.9],
    [17, 111, 11, 0.14, 0.98],
  ]
  for (const [rx, ry, r, a0, a1] of ripples) {
    const p = arcPath(rx, ry, r, PI * a0, PI * a1)
    B.strokeId(p, 2, 0.95)
    B.stroke(p, 0.22, 0.95, 0.9)
  }
  // 浮萍小点
  for (const [x, y, r] of [
    [52, 14, 1.0],
    [55.5, 12.2, 0.7],
    [86, 39, 0.9],
    [88.2, 41, 0.6],
    [12, 62, 0.8],
  ]) {
    B.fill(ellipsePath(x, y, r * 1.25, r * 0.8, -20), 2, rg(x, y, r * 1.6, [[0, 0.35], [1, -0.2]]))
    B.stroke(ellipsePath(x, y, r * 1.25, r * 0.8, -20), -0.45, 0.3, 0.6)
  }
}

/* ============ 三、蝴蝶 ============ */

function paintButterfly(B) {
  const cx = 50
  const cy = 58

  // 翅（左右对称）
  for (const side of [-1, 1]) {
    const S = (p) => place(p, cx, cy, 0, side, 1)

    // 前翅外轮廓（点色为缘）
    const fw = new Path2D()
    fw.moveTo(2, -12)
    fw.bezierCurveTo(8, -27, 22, -37, 38, -35)
    fw.bezierCurveTo(43, -27, 41, -14, 36, -4)
    fw.bezierCurveTo(32, -1, 27, 0, 22, 1)
    fw.bezierCurveTo(14, 2, 7, 2, 2, 0)
    fw.closePath()
    const fwW = S(fw)
    B.fill(fwW, 3, lg(side > 0 ? cx + 2 : cx - 2, cy - 8, side > 0 ? cx + 38 : cx - 38, cy - 32, [[0, -0.1], [1, 0.3]]))
    // 前翅内区（主色）
    const fwInBase = new Path2D()
    fwInBase.addPath(fw, new DOMMatrix().translate(2, -9).scale(0.8).translate(-2, 9))
    const fwIn = S(fwInBase)
    B.fill(fwIn, 1, rg(cx, cy - 2, 40, [[0, -0.36], [0.45, -0.05], [0.8, 0.28], [1, 0.4]]))
    B.stroke(fwIn, -0.42, 0.46, 0.7)
    B.stroke(fwW, -0.6, 0.62, 0.9)
    // 前翅脉
    for (const [ex, ey] of [
      [36, -30],
      [38.5, -18],
      [34, -6],
      [25, -0.5],
    ]) {
      const v = new Path2D()
      v.moveTo(3, -7)
      v.quadraticCurveTo(16, -18, ex, ey)
      B.stroke(S(v), -0.42, 0.42, 0.6)
    }
    // 前翅缘斑（副色）
    for (const [bx, by, br] of [
      [30.5, -29.5, 1.6],
      [35.2, -23, 1.7],
      [36.4, -14.5, 1.6],
      [33.2, -6.5, 1.5],
    ]) {
      const dot = S(circlePath(bx, by, br))
      B.fill(dot, 2, rg(cx + side * bx - 0.4, cy + by - 0.4, br * 1.5, [[0, 0.55], [1, 0.05]]))
      B.stroke(dot, -0.45, 0.36, 0.75)
    }

    // 后翅外轮廓（点色为缘，带燕尾）
    const hw = new Path2D()
    hw.moveTo(2, 0)
    hw.bezierCurveTo(14, 0, 27, 4, 31, 14)
    hw.bezierCurveTo(34, 25, 29, 36, 20, 41)
    hw.bezierCurveTo(16, 43, 12, 40, 8, 32)
    hw.bezierCurveTo(4, 24, 2, 12, 2, 0)
    hw.closePath()
    // 燕尾
    const tailBase = place(bladePath(14.5, 2.4, { bulge: 0.42, bend: 0.5 }), 17.5, 37, 152)
    const tailP = S(tailBase)
    B.fill(tailP, 1, lg(cx + side * 17, cy + 38, cx + side * 25, cy + 52, [[0, -0.2], [1, 0.3]]))
    B.stroke(tailP, -0.6, 0.5, 0.9)
    const hwW = S(hw)
    B.fill(hwW, 3, lg(cx + side * 4, cy + 2, cx + side * 26, cy + 38, [[0, -0.1], [1, 0.28]]))
    const hwInBase = new Path2D()
    hwInBase.addPath(hw, new DOMMatrix().translate(2, 1).scale(0.78).translate(-2, -1))
    const hwIn = S(hwInBase)
    B.fill(hwIn, 1, rg(cx, cy, 40, [[0, -0.34], [0.5, 0.0], [0.85, 0.28], [1, 0.38]]))
    B.stroke(hwIn, -0.42, 0.46, 0.7)
    B.stroke(hwW, -0.6, 0.62, 0.9)
    // 后翅内区副色晕
    const patch = S(ellipsePath(11.5, 17.5, 4.8, 6.4, 18))
    B.fill(patch, 2, rg(cx + side * 11, cy + 15, 10, [[0, 0.34], [0.6, 0.06], [1, -0.28]]))
    B.stroke(patch, -0.4, 0.38, 0.55)
    // 后翅眼斑（点色外圈、副色内心）
    for (const [ex, ey, er] of [
      [24.5, 27.5, 3.5],
      [13.8, 34, 2.4],
      [16, 9.5, 1.8],
    ]) {
      const o = S(circlePath(ex, ey, er))
      B.fill(o, 3, rg(cx + side * ex - 0.4, cy + ey - 0.4, er * 1.5, [[0, 0.42], [1, -0.12]]))
      B.stroke(o, -0.5, 0.4, 0.8)
      const inr = S(circlePath(ex, ey, er * 0.54))
      B.fill(inr, 2, rg(cx + side * ex, cy + ey, er, [[0, 0.5], [1, 0.1]]))
      const ctr = S(circlePath(ex, ey, er * 0.2))
      B.fillSh(ctr, -0.6)
    }
    // 后翅脉
    for (const [ex, ey] of [
      [30, 16],
      [28, 28],
      [20, 39],
      [10, 31],
    ]) {
      const v = new Path2D()
      v.moveTo(3, 3)
      v.quadraticCurveTo(14, 12, ex, ey)
      B.stroke(S(v), -0.42, 0.42, 0.6)
    }
    // 触角（点色）
    const ant = new Path2D()
    ant.moveTo(1.2, -16.4)
    ant.bezierCurveTo(3.5, -25, 8.5, -33, 15, -37.5)
    B.strokeId(S(ant), 3, 0.8)
    B.stroke(S(ant), -0.6, 0.9, 0.75)
    const club = S(ellipsePath(15.4, -37.8, 1.5, 1.1, side > 0 ? -30 : 30))
    B.fill(club, 3, rg(cx + side * 15, cy - 38, 2.2, [[0, 0.5], [1, 0.05]]))
  }

  // 身：腹、胸、头
  const bodyPts = [cx, cy + 2, cx + 0.6, cy + 10, cx - 0.4, cy + 18, cx, cy + 27]
  const abdo = ribbonPath(bodyPts, (t) => 3.4 - 2.1 * t, 16)
  B.fill(abdo, 2, lg(cx, cy + 2, cx, cy + 27, [[0, 0.05], [1, -0.42]]))
  B.stroke(abdo, -0.62, 0.56, 0.9)
  // 腹节
  for (let i = 1; i <= 4; i++) {
    const yy = cy + 6 + i * 4.1
    const seg = new Path2D()
    seg.moveTo(cx - 1.5 + i * 0.22, yy)
    seg.quadraticCurveTo(cx, yy + 0.7, cx + 1.5 - i * 0.22, yy)
    B.stroke(seg, -0.55, 0.38, 0.6)
  }
  const thorax = ellipsePath(cx, cy - 5.5, 3.7, 7.2, 0)
  B.fill(thorax, 2, rg(cx - 1.4, cy - 8, 9, [[0, 0.28], [0.5, -0.1], [1, -0.5]]))
  B.stroke(thorax, -0.62, 0.55, 0.9)
  const head = circlePath(cx, cy - 14.2, 3.1)
  B.fill(head, 2, rg(cx - 1, cy - 15.4, 4.6, [[0, 0.25], [1, -0.42]]))
  B.stroke(head, -0.62, 0.55, 0.9)
  // 复眼（点色）
  for (const side of [-1, 1]) {
    const eye = circlePath(cx + side * 2.3, cy - 15.2, 1.1)
    B.fill(eye, 3, rg(cx + side * 2.3 - 0.3, cy - 15.5, 1.5, [[0, 0.45], [1, -0.2]]))
    B.fillSh(circlePath(cx + side * 2.3, cy - 15.2, 0.36), 0.85)
  }
}

/* ============ 四、祥云 ============ */

function cloudTail(B, pts, w0, w1, { role = 2, accent = true } = {}) {
  const wf = (t) => w1 + (w0 - w1) * Math.pow(1 - t, 0.85)
  const path = ribbonPath(pts, wf, 28)
  B.fill(path, role, lg(pts[0], pts[1], pts[6], pts[7], [[0, -0.06], [0.55, 0.06], [1, 0.3]]))
  B.stroke(path, -0.56, 0.5, 0.85)
  // 上缘高光
  const hp = ribbonPath(
    [pts[0] - 0.3, pts[1] - 0.5, pts[2] - 0.3, pts[3] - 0.5, pts[4] - 0.3, pts[5] - 0.5, pts[6] - 0.3, pts[7] - 0.5],
    (t) => wf(t) * 0.26,
    24
  )
  B.tint(hp, 0.42, 0.6)
  if (accent) {
    // 尾心一缕点色细线
    const ap = ribbonPath(pts, (t) => wf(t) * 0.15 * (1 - t * 0.6), 24)
    B.fillId(ap, 3)
  }
  return path
}

function cloudLobe(
  B,
  cx,
  cy,
  r,
  { rx = 1.0, ry = 0.92, role = 1, curl = 0.5, turns = 1.35, dir = 1, startAng = PI * 0.5, spiralW = 0.062, outline = -0.5, outlineW = 0.55 } = {}
) {
  const lobe = ellipsePath(cx, cy, r * rx, r * ry, 0)
  B.fill(
    lobe,
    role,
    rg(cx - r * rx * 0.34, cy - r * ry * 0.42, r * 1.52, [[0, 0.64], [0.32, 0.32], [0.66, -0.1], [1, -0.5]])
  )
  lightTint(B, lobe, cx, cy, r * 1.05, 0.45)
  B.stroke(lobe, outline, outlineW, 0.82)
  // 卷头：点色细螺旋（自下方起卷）
  if (curl > 0) {
    const scx = cx + r * 0.04 * dir
    const scy = cy + r * 0.08
    const sp = spiralPath(scx, scy, r * curl, r * 0.09, turns, startAng, dir, 64)
    const w = Math.max(0.86, r * spiralW)
    B.stroke(sp, -0.34, w + 0.45, 0.25)
    B.strokeId(sp, 3, w)
  }
}

function paintCloud(B) {
  // 云尾四条：左右上扬、左右垂势，内缀点色细缕
  cloudTail(B, [55, 58, 68, 68, 84, 64, 96, 47], 6.8, 1.1)
  cloudTail(B, [45, 58, 32, 68, 16, 64, 4, 47], 6.8, 1.1)
  cloudTail(B, [47, 61, 43, 80, 27, 88, 6, 103], 5.8, 1.0)
  cloudTail(B, [53, 61, 59, 79, 75, 88, 94, 86], 5.8, 1.0)

  // 如意云头：外小卷 → 中卷 → 底托 → 中央主卷
  cloudLobe(B, 16.5, 56, 8.6, { rx: 1.06, ry: 0.88, curl: 0.46, turns: 1.2, dir: 1, startAng: PI * 0.66, spiralW: 0.085, outline: -0.46, outlineW: 0.5 })
  cloudLobe(B, 83.5, 56, 8.6, { rx: 1.06, ry: 0.88, curl: 0.46, turns: 1.2, dir: -1, startAng: PI * 0.34, spiralW: 0.085, outline: -0.46, outlineW: 0.5 })
  cloudLobe(B, 31, 48.5, 12.4, { rx: 1.06, ry: 0.9, curl: 0.5, turns: 1.35, dir: 1, startAng: PI * 0.6, spiralW: 0.062 })
  cloudLobe(B, 69, 48.5, 12.4, { rx: 1.06, ry: 0.9, curl: 0.5, turns: 1.35, dir: -1, startAng: PI * 0.4, spiralW: 0.062 })
  cloudLobe(B, 50, 56.5, 9.2, { rx: 1.36, ry: 0.72, curl: 0.42, turns: 1.15, dir: 1, startAng: PI * 0.5, spiralW: 0.075, outline: -0.45, outlineW: 0.5 })
  cloudLobe(B, 50, 37.5, 16.2, { rx: 1.02, ry: 0.95, curl: 0.54, turns: 1.6, dir: 1, startAng: PI * 0.68, spiralW: 0.06 })

  // 云珠（点色）
  for (const [x, y, r] of [
    [86, 24, 1.9],
    [92.5, 32, 1.3],
    [14, 28, 1.6],
  ]) {
    B.fill(circlePath(x, y, r), 3, rg(x - r * 0.35, y - r * 0.35, r * 1.6, [[0, 0.6], [1, -0.12]]))
    B.stroke(circlePath(x, y, r), -0.5, 0.4, 0.8)
  }
}

/* ============ 五、折枝花鸟：梨花栖禽 ============ */

function leafBlade(B, x, y, rotDeg, L, W, bend = 0) {
  const p = place(bladePath(L, W, { bulge: 0.62, bend }), x, y, rotDeg)
  const tx = x + Math.sin(rotDeg * DEG) * L
  const ty = y - Math.cos(rotDeg * DEG) * L
  const [mcx, mcy] = toWorld(x, y, rotDeg, 1, bend * W * 0.3, -L * 0.46)
  B.fill(p, 2, lg(x, y, tx, ty, [[0, -0.52], [0.45, -0.14], [1, 0.22]]))
  lightTint(B, p, mcx, mcy, L * 0.52, 0.55)
  B.stroke(p, -0.52, 0.42, 0.85)
  const rib = new Path2D()
  rib.moveTo(0, -L * 0.08)
  rib.quadraticCurveTo(bend * W * 0.3, -L * 0.5, bend * W * 0.85, -L * 0.86)
  B.stroke(place(rib, x, y, rotDeg), 0.4, 0.36, 0.7)
  for (const d of [-1, 1]) {
    for (let k = 1; k <= 2; k++) {
      const t = 0.25 + k * 0.22
      const v = new Path2D()
      v.moveTo(bend * W * 0.8 * t * t, -L * t)
      v.quadraticCurveTo(d * W * 0.34, -L * (t + 0.03), d * W * 0.5, -L * (t + 0.1))
      B.stroke(place(v, x, y, rotDeg), 0.24, 0.26, 0.5)
    }
  }
}

// 五瓣梨花（round）、半开或花苞
function blossom5(B, x, y, r, rotDeg, seed = 1, { half = false } = {}) {
  const n = half ? 3 : 5
  const step = half ? 60 : 72
  for (let i = 0; i < n; i++) {
    const a = rotDeg + i * step + (i === 0 ? 0 : (Math.sin(seed * 7.3 + i * 2.1) * 0.16) / DEG)
    const L = r * (1.16 + 0.06 * Math.sin(seed + i * 1.7))
    const W = r * 0.66
    const p = place(bladePath(L, W, { bulge: 0.86, bend: 0.08 * Math.sin(seed * 3 + i), tipW: W * 0.95 }), x, y, a)
    B.fill(p, 1, rg(x, y, r * 1.45, [[0, -0.36], [0.42, -0.12], [0.8, 0.24], [1, 0.36]]))
    B.stroke(p, -0.5, 0.46, 0.82)
    veins(B, x, y, a, L, W, { dark: -0.27, light: 0.3, n: 1 })
  }
  // 花蕊（点色）：小花心 + 细丝蕊点
  B.fill(circlePath(x, y, r * 0.17), 3, rg(x - 0.4, y - 0.4, r * 0.3, [[0, 0.35], [1, -0.34]]))
  const cnt = half ? 6 : 10
  for (let i = 0; i < cnt; i++) {
    const a = i * 2.399 + seed
    const rr = r * (0.34 + 0.34 * Math.sqrt((i + 0.4) / cnt))
    const dx = x + Math.cos(a) * rr
    const dy = y + Math.sin(a) * rr
    const fil = new Path2D()
    fil.moveTo(x, y)
    fil.lineTo(dx, dy)
    B.strokeId(fil, 3, 0.42, 0.9)
    B.fill(circlePath(dx, dy, Math.max(0.56, r * 0.095)), 3, rg(dx - 0.2, dy - 0.2, 1, [[0, 0.62], [1, 0.12]]))
  }
}

function flowerBud(B, x, y, r, rotDeg) {
  // 萼片（副色）
  for (const a of [-34, 32]) {
    const sep = place(bladePath(r * 1.5, r * 0.45, { bulge: 0.58, bend: a > 0 ? 0.3 : -0.3 }), x, y + r * 0.35, rotDeg + a)
    B.fill(sep, 2, lg(x, y + r * 0.4, x, y - r, [[0, -0.4], [1, 0.06]]))
    B.stroke(sep, -0.54, 0.4, 0.82)
  }
  const bud = place(bladePath(r * 2.5, r * 1.05, { bulge: 0.72, bend: 0.06, tipW: r * 0.42 }), x, y + r * 0.3, rotDeg)
  const [tx, ty] = [x + Math.sin(rotDeg * DEG) * r * 2.4, y - Math.cos(rotDeg * DEG) * r * 2.4]
  B.fill(bud, 1, lg(x, y, tx, ty, [[0, -0.36], [0.5, -0.02], [1, 0.4]]))
  B.stroke(bud, -0.52, 0.46, 0.85)
  veins(B, x, y + r * 0.3, rotDeg, r * 2.4, r, { dark: -0.3, light: 0.28, n: 1 })
}

function paintBlossom(B) {
  // —— 枝干：自右下入画，回折向左上；分四小枝 ——
  // 主干（粗）
  branch(B, [103, 114, 80, 106, 62, 96, 43, 80], 5.0, 2.7, { steps: 30 })
  // 左上主枝（渐细至梢）
  branch(B, [43.6, 80.4, 30, 74, 22, 62, 13, 43], 2.8, 0.95, { steps: 28 })
  // 右上小枝（托两朵花）
  branch(B, [66, 97.5, 72, 80, 79, 67, 83.5, 47], 1.9, 0.6, { steps: 26 })
  // 右下小枝托梢头花苞
  branch(B, [74.5, 84, 84, 78, 88.5, 68, 91.5, 58], 1.1, 0.42, { steps: 20 })
  // 左下小枝
  branch(B, [35, 77, 27, 86, 19, 92, 9, 95], 1.7, 0.45, { steps: 22 })
  // 中上小枝
  branch(B, [25.2, 66, 30, 58, 34, 52, 36.5, 41], 1.25, 0.42, { steps: 20 })
  // 梢头短梗
  branch(B, [83.5, 47, 85.5, 43, 86.8, 41, 88.6, 38.2], 0.7, 0.32, { steps: 10, hi: 0 })
  branch(B, [13, 43, 11.8, 39, 11, 36.5, 10, 34], 0.7, 0.32, { steps: 10, hi: 0 })
  // 花梗：把每一朵花、每一枚苞都托在枝上
  const pedicels = [
    [83.2, 47.6, 82.5, 46.2],
    [79.4, 60.6, 78.0, 64.2],
    [36.5, 41.6, 36.2, 39.5],
    [13.0, 43.6, 12.0, 41.4],
    [9.4, 95.2, 11.0, 95.5],
    [29.0, 83.4, 28.5, 81.5],
    [91.4, 58.2, 90.8, 57.8],
    [25.2, 63.8, 23.4, 59.0],
    [35.6, 43.4, 34.6, 45.4],
  ]
  for (const [x0, y0, x1, y1] of pedicels) {
    const p = new Path2D()
    p.moveTo(x0, y0)
    p.quadraticCurveTo((x0 + x1) / 2 + (y1 - y0) * 0.12, (y0 + y1) / 2 - (x1 - x0) * 0.1, x1, y1)
    B.strokeId(p, 2, 1.15)
    B.stroke(p, -0.52, 1.35, 0.9)
    B.stroke(p, 0.12, 0.34, 0.6)
  }
  // 节疤
  for (const [kx, ky, kr] of [
    [51, 86.5, 1.5],
    [70, 97, 1.3],
    [33, 74.5, 1.1],
  ]) {
    B.fill(ellipsePath(kx, ky, kr * 1.5, kr, -25), 2, -0.56)
    B.stroke(ellipsePath(kx, ky, kr * 1.5, kr, -25), -0.72, 0.4, 0.7)
  }
  // 点苔
  for (const [dx, dy, dr] of [
    [47, 83.5, 0.95],
    [49, 82.6, 0.7],
    [60, 91.8, 0.9],
    [76, 100.5, 1.0],
    [37, 75.2, 0.8],
    [27.5, 68.5, 0.75],
  ]) {
    B.fill(ellipsePath(dx, dy, dr * 1.2, dr * 0.85, 0), 2, -0.58)
  }

  // —— 叶（副色，成对生于枝节） ——
  const leaves = [
    // [基点 x, 基点 y, 朝向, 长, 半宽, 弯]
    [73.45, 77.9, 68, 9.8, 2.5, 0.18],
    [77.5, 67.4, -50, 9.2, 2.3, -0.16],
    [81.3, 55.6, 64, 8.2, 2.1, 0.15],
    [21.2, 57.8, -66, 9.0, 2.3, -0.16],
    [28.0, 68.2, 64, 9.4, 2.4, 0.18],
    [17.0, 51.1, -100, 8.2, 2.1, -0.16],
    [21.7, 89.0, -38, 8.8, 2.2, -0.15],
    [13.9, 93.2, 80, 7.6, 2.0, 0.15],
    [33.0, 51.8, 58, 8.2, 2.1, 0.16],
    [30.2, 57.4, -60, 8.4, 2.1, -0.16],
    [45.6, 81.6, 142, 8.8, 2.2, 0.14],
  ]
  for (const [x, y, rot, L, W, bend] of leaves) leafBlade(B, x, y, rot, L, W, bend)

  // —— 花：梨花六朵（大小、朝向各异），花苞三枚 ——
  blossom5(B, 82.5, 46.2, 7.6, 12, 1.3)
  blossom5(B, 78.0, 64.2, 7.0, 40, 2.7)
  blossom5(B, 36.2, 39.5, 7.4, -16, 3.1)
  blossom5(B, 12.0, 41.4, 7.3, -28, 4.9)
  blossom5(B, 11.0, 95.5, 6.9, 24, 5.6)
  blossom5(B, 28.5, 81.5, 6.2, 58, 6.4, { half: true })
  flowerBud(B, 90.8, 57.8, 3.7, 62)
  flowerBud(B, 23.4, 59.0, 3.4, -58)
  flowerBud(B, 34.6, 45.4, 3.3, -24)

  // —— 栖禽：落在主干上，回首向花 ——
  paintBird(B, 54, 68)
}

function paintBird(B, bx, by) {
  const W = (lx, ly) => [bx + lx, by + ly]
  const wx = (lx) => bx + lx
  const wy = (ly) => by + ly

  // 尾羽（副色）：三枚长羽，自背后斜下
  const tailSpecs = [
    [11.5, 1.0, 28.5, 3.2, 102, -0.3],
    [12.0, 2.4, 31.0, 3.1, 111, 0.0],
    [12.5, 3.6, 27.5, 2.9, 120, 0.32],
  ]
  for (const [tx, ty, L, Wd, ang, bend] of tailSpecs) {
    const p = place(bladePath(L, Wd, { bulge: 0.46, bend }), bx + tx, by + ty, ang)
    const [ex, ey] = [bx + tx + Math.sin(ang * DEG) * L, by + ty - Math.cos(ang * DEG) * L]
    B.fill(p, 2, lg(bx + tx, by + ty, ex, ey, [[0, -0.12], [0.6, -0.34], [1, -0.56]]))
    B.stroke(p, -0.68, 0.52, 0.9)
    const rib = new Path2D()
    rib.moveTo(0, -3)
    rib.lineTo(bend * Wd * 0.6, -L * 0.9)
    B.stroke(place(rib, bx + tx, by + ty, ang), 0.28, 0.36, 0.6)
  }

  // 腿爪（副色深）：抓在枝上
  for (const [lx0, ly0, lx1, ly1, lx2, ly2] of [
    [-0.5, 9.5, -1.6, 16.5, -1.2, 20.5],
    [4.2, 9.8, 5.0, 17.5, 6.4, 21.5],
  ]) {
    const leg = new Path2D()
    leg.moveTo(bx + lx0, by + ly0)
    leg.lineTo(bx + lx1, by + ly1)
    leg.lineTo(bx + lx2, by + ly2)
    B.strokeId(leg, 2, 1.05)
    B.stroke(leg, -0.66, 1.25, 0.9)
    for (const d of [-1.4, 0.2, 1.6]) {
      const toe = new Path2D()
      toe.moveTo(bx + lx2, by + ly2)
      toe.lineTo(bx + lx2 + d, by + ly2 + 1.7)
      B.strokeId(toe, 2, 0.85)
      B.stroke(toe, -0.66, 1.0, 0.9)
    }
  }

  // 身体（主色）：头、胸、腹、背一体，较前版略收身，颈项更分明
  const body = new Path2D()
  body.moveTo(wx(-17.6), wy(-17.4))
  body.bezierCurveTo(wx(-13.2), wy(-18.2), wx(-8.4), wy(-15.6), wx(-3.4), wy(-13.4))
  body.bezierCurveTo(wx(4), wy(-12), wx(13), wy(-9), wx(17.6), wy(-2.4))
  body.bezierCurveTo(wx(19.4), wy(1.5), wx(18.8), wy(5), wx(16.6), wy(7))
  body.bezierCurveTo(wx(11.5), wy(10.8), wx(4), wy(12.2), wx(-2.6), wy(11.6))
  body.bezierCurveTo(wx(-10.5), wy(11), wx(-17.2), wy(6.4), wx(-20.2), wy(-0.4))
  body.bezierCurveTo(wx(-22.8), wy(-5.2), wx(-23.4), wy(-10), wx(-21.6), wy(-13.8))
  body.bezierCurveTo(wx(-20.6), wy(-16.4), wx(-19.2), wy(-17.4), wx(-17.6), wy(-17.4))
  body.closePath()
  B.fill(body, 1, rg(wx(-9), wy(2), 27, [[0, 0.48], [0.42, 0.16], [0.78, -0.24], [1, -0.5]]))
  lightTint(B, body, wx(-4), wy(-2), 22, 0.5)
  B.stroke(body, -0.6, 0.6, 0.9)

  // 羽衣细节：胸腹软羽
  B.clip('sh', body, () => {
    const ctx = B.sh
    ctx.save()
    ctx.lineCap = 'round'
    for (const [x0, y0, cx0, cy0, x1, y1] of [
      [-15, 3, -10, 8, -5, 9.5],
      [-17, -1, -12, 3.5, -7, 5],
      [-13, 7.5, -8, 11, -2, 11.5],
      [-9, -5, -5, -1.5, 0, -1],
    ]) {
      const p = new Path2D()
      p.moveTo(wx(x0), wy(y0))
      p.quadraticCurveTo(wx(cx0), wy(cy0), wx(x1), wy(y1))
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 0.42
      ctx.stroke(p)
    }
    ctx.restore()
  })

  // 头顶冠羽（副色）
  const crown = new Path2D()
  crown.moveTo(wx(-22.4), wy(-13.6))
  crown.bezierCurveTo(wx(-22.6), wy(-17.6), wx(-19), wy(-19.6), wx(-15), wy(-19.2))
  crown.bezierCurveTo(wx(-11), wy(-18.8), wx(-8.5), wy(-16.8), wx(-7.4), wy(-14.6))
  crown.bezierCurveTo(wx(-10), wy(-15.4), wx(-13), wy(-15.8), wx(-15.5), wy(-14.6))
  crown.bezierCurveTo(wx(-18), wy(-13.4), wx(-20), wy(-12), wx(-22.4), wy(-13.6))
  crown.closePath()
  B.fill(crown, 2, lg(wx(-21), wy(-19), wx(-9), wy(-14), [[0, 0.22], [0.5, -0.06], [1, -0.4]]))
  B.stroke(crown, -0.6, 0.46, 0.85)

  // 颊斑（点色）
  const cheek = ellipsePath(wx(-16.4), wy(-5.9), 2.7, 2.0, -18)
  B.fill(cheek, 3, rg(wx(-16.8), wy(-6.4), 3.8, [[0, 0.42], [0.6, 0.08], [1, -0.24]]))
  B.stroke(cheek, -0.42, 0.4, 0.55)

  // 折翼（副色，鳞状羽片）
  const wing = new Path2D()
  wing.moveTo(wx(-5), wy(-9))
  wing.bezierCurveTo(wx(3), wy(-11.6), wx(13), wy(-9.2), wx(19.2), wy(-0.8))
  wing.bezierCurveTo(wx(20.4), wy(2.2), wx(19), wy(4.8), wx(15.6), wy(6.2))
  wing.bezierCurveTo(wx(8), wy(5.4), wx(0), wy(3.2), wx(-4.6), wy(0.2))
  wing.bezierCurveTo(wx(-6.8), wy(-3), wx(-6.8), wy(-6), wx(-5), wy(-9))
  wing.closePath()
  B.fill(wing, 2, lg(wx(-4), wy(-9), wx(19), wy(6), [[0, 0.34], [0.45, -0.04], [1, -0.46]]))
  lightTint(B, wing, wx(6), wy(-2), 12, 0.45)
  B.stroke(wing, -0.66, 0.56, 0.9)
  // 翼上羽片：三排鳞纹
  B.clip('both', wing, (ctx) => {
    const isId = ctx === B.id
    ctx.save()
    ctx.lineCap = 'round'
    for (let row = 0; row < 3; row++) {
      const yBase = -6.5 + row * 4.0
      const n = 5 - row
      for (let k = 0; k < n; k++) {
        const xBase = -2.5 + row * 2.4 + k * (row === 0 ? 4.0 : row === 1 ? 3.6 : 2.6)
        if (row === 2 && k > 0) continue
        const p = new Path2D()
        p.moveTo(wx(xBase), wy(yBase + 0.4))
        p.quadraticCurveTo(wx(xBase + 1.5), wy(yBase + 2.8), wx(xBase + 3.0), wy(yBase + 0.6))
        if (isId) {
          ctx.strokeStyle = 'rgba(0,0,0,0)'
          continue
        }
        ctx.strokeStyle = 'rgba(0,0,0,0.42)'
        ctx.lineWidth = 0.42
        ctx.stroke(p)
        const p2 = new Path2D()
        p2.moveTo(wx(xBase + 0.2), wy(yBase + 0.1))
        p2.quadraticCurveTo(wx(xBase + 1.5), wy(yBase + 2.2), wx(xBase + 2.8), wy(yBase + 0.3))
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'
        ctx.lineWidth = 0.36
        ctx.stroke(p2)
      }
    }
    // 初级飞羽线
    if (!isId) {
      for (const [x0, y0, x1, y1] of [
        [11, -2.5, 18.5, 3.4],
        [8.5, 0.6, 15.4, 5.6],
        [5.5, 2.4, 11.4, 6.2],
      ]) {
        const p = new Path2D()
        p.moveTo(wx(x0), wy(y0))
        p.quadraticCurveTo(wx((x0 + x1) / 2 + 0.6), wy((y0 + y1) / 2 - 0.3), wx(x1), wy(y1))
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'
        ctx.lineWidth = 0.44
        ctx.stroke(p)
        const p2 = new Path2D()
        p2.moveTo(wx(x0 + 0.2), wy(y0 + 0.7))
        p2.quadraticCurveTo(wx((x0 + x1) / 2 + 0.8), wy((y0 + y1) / 2 + 0.4), wx(x1 + 0.1), wy(y1 + 0.6))
        ctx.strokeStyle = 'rgba(255,255,255,0.34)'
        ctx.lineWidth = 0.34
        ctx.stroke(p2)
      }
    }
    ctx.restore()
  })

  // 眼
  const eyeX = wx(-18.8)
  const eyeY = wy(-10.8)
  B.fill(circlePath(eyeX, eyeY, 1.85), 3, -0.72)
  B.stroke(circlePath(eyeX, eyeY, 2.15), 0.55, 0.42, 0.85)
  B.fillSh(circlePath(eyeX - 0.52, eyeY - 0.56, 0.58), 0.92)

  // 喙（点色）
  const beak = new Path2D()
  beak.moveTo(wx(-22.5), wy(-13.4))
  beak.lineTo(wx(-31.2), wy(-11.0))
  beak.lineTo(wx(-22.2), wy(-8.7))
  beak.quadraticCurveTo(wx(-21.8), wy(-11.0), wx(-22.5), wy(-13.4))
  beak.closePath()
  B.fill(beak, 3, lg(wx(-23), wy(-13.4), wx(-31), wy(-11), [[0, -0.05], [1, 0.36]]))
  B.stroke(beak, -0.6, 0.46, 0.9)
  const mouth = new Path2D()
  mouth.moveTo(wx(-31.0), wy(-11.0))
  mouth.lineTo(wx(-22.8), wy(-10.8))
  B.stroke(mouth, -0.55, 0.34, 0.75)

  // 身体轮廓再勾一遍，压住翼根毛边
  B.stroke(body, -0.6, 0.55, 0.55)
}

/* ============ 导出 ============ */

export { paintKoi }

export const MOTIF_PAINTERS = {
  peony: paintPeony,
  lotus: paintLotus,
  butterfly: paintButterfly,
  cloud: paintCloud,
  blossom: paintBlossom,
}
