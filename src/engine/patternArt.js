// 纹样「工笔画」栅格化引擎：先用 Canvas 2D 以矢量路径（花瓣、叶脉、枝干、翎毛）画出两幅图——
// ① 色格图（每个色号用一种键色平涂，只记「哪一格是什么色」）
// ② 明暗图（灰度图：128 为中性，亮为高光、暗为阴影，记「这一格受光幾何」）
// 再把两幅图按经线×纬线抽样成栅格，交给 silkTexture 逐丝线织出。
// 这样纹样与分辨率无关：缩略图、织造幅面、作品卡都用同一份矢量画稿。

const PI = Math.PI
const TAU = Math.PI * 2

/* ============ 颜色小工具 ============ */

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v
}

export function gray(v) {
  const g = clamp255(Math.round(128 + v * 127))
  return `rgb(${g},${g},${g})`
}

function grayA(v, a) {
  const g = clamp255(Math.round(128 + v * 127))
  return `rgba(${g},${g},${g},${a})`
}

function hash01(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b)
  x ^= x >>> 13
  x = Math.imul(x, 0xc2b2ae35)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

/** 确定性伪随机（同一 seed 永远同值） */
export function rnd(seed) {
  return hash01(Math.floor(seed * 9973) + 7)
}

/** 在 [-1, 1] 间抖动 */
export function jit(seed, amt = 1) {
  return (rnd(seed) * 2 - 1) * amt
}

function hslToRgb(h, s, l) {
  const a = s * Math.min(l, 1 - l)
  const f = (n) => {
    const k = (n + h * 12) % 12
    return l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)))
  }
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)]
}

/** 生成 n 个彼此分得开的「键色」，只用于色格图分类，不上屏 */
export function makeKeys(n) {
  const keys = []
  for (let i = 0; i < n; i++) {
    const h = (i * 0.61803398875 + 0.07) % 1
    const s = i % 3 === 0 ? 0.85 : 0.7
    const l = i % 2 === 0 ? 0.42 : 0.62
    keys.push(hslToRgb(h, s, l))
  }
  return keys
}

function keyCssOf(keys) {
  return keys.map((k) => `rgb(${k[0]},${k[1]},${k[2]})`)
}

/* ============ 路径构造（美术坐标：宽 100，高 100 × rows/cols） ============ */

/** 把局部路径放到 (x, y)，顺时针旋转 rotDeg（0 = 朝上），可缩放（负值镜像） */
export function place(path, x, y, rotDeg = 0, sx = 1, sy = sx) {
  const m = new DOMMatrix().translate(x, y).rotate(rotDeg).scale(sx, sy)
  const out = new Path2D()
  out.addPath(path, m)
  return out
}

/** 以 (px, py) 为不动点缩放路径 */
export function scaleAbout(path, px, py, s) {
  const m = new DOMMatrix().translate(px, py).scale(s).translate(-px, -py)
  const out = new Path2D()
  out.addPath(path, m)
  return out
}

/** 平移路径 */
export function shift(path, dx, dy) {
  const m = new DOMMatrix().translate(dx, dy)
  const out = new Path2D()
  out.addPath(path, m)
  return out
}

export function circlePath(cx, cy, r) {
  const p = new Path2D()
  p.arc(cx, cy, Math.max(0.01, r), 0, TAU)
  return p
}

export function ellipsePath(cx, cy, rx, ry, rotDeg = 0) {
  const p = new Path2D()
  p.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), (rotDeg * PI) / 180, 0, TAU)
  return p
}

/**
 * 花瓣/叶片（局部坐标：基部 (0,0)，尖端指向 −y）。
 * bulge 越大越饱满；tipW > 0 时尖端圆润（宽 tipW）；bend 让尖偏向一侧（单位：半宽）。
 */
export function bladePath(L, W, { bulge = 0.5, bend = 0, tipW = 0 } = {}) {
  const tx = bend * W
  const p = new Path2D()
  const ex = tx - tipW * 0.5
  const ey = -L * 0.95
  p.moveTo(0, 0)
  p.bezierCurveTo(-W * bulge * 1.1, -L * 0.16, -W * (0.76 + bulge * 0.3), -L * 0.58, ex, ey)
  if (tipW > 0) {
    p.bezierCurveTo(tx - tipW * 0.62, -L * 1.04, tx + tipW * 0.62, -L * 1.04, tx + tipW * 0.5, ey)
  }
  p.bezierCurveTo(W * (0.76 + bulge * 0.3), -L * 0.58, W * bulge * 1.1, -L * 0.16, 0, 0)
  p.closePath()
  return p
}

/** 牡丹瓣：宽大、瓣端三起波浪（局部坐标同上） */
export function rufflePetalPath(L, W, { bend = 0, lobes = 3 } = {}) {
  const tx = bend * W
  const p = new Path2D()
  const x0 = -W * 0.84
  const x1 = W * 0.84
  p.moveTo(0, 0)
  p.bezierCurveTo(-W * 0.66, -L * 0.14, -W * 1.1, -L * 0.5, x0, -L * 0.84)
  const seg = (x1 - x0) / lobes
  for (let i = 0; i < lobes; i++) {
    const xa = x0 + i * seg
    const xb = xa + seg
    const xm = (xa + xb) * 0.5 + tx * (0.5 + i / lobes)
    const peak = i === Math.floor(lobes / 2) ? 1.07 : 1.03
    p.quadraticCurveTo(xm, -L * peak, xb, -L * 0.84)
  }
  const xr = x1
  p.bezierCurveTo(W * 1.1, -L * 0.5, W * 0.66, -L * 0.14, 0, 0)
  void xr
  p.closePath()
  return p
}

/** 带锯齿的叶片（局部坐标同 bladePath）：牡丹叶、菊叶的锯齿边 */
export function serratedLeafPath(L, W, { teeth = 4, bend = 0, depth = 0.24 } = {}) {
  const N = teeth * 6
  const left = []
  const right = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const prof = Math.pow(Math.sin(PI * Math.pow(t, 0.72)), 0.82)
    const u = (t * teeth) % 1
    const tooth = u < 0.72 ? u / 0.72 : 1 - (u - 0.72) / 0.28
    const w = W * prof * (1 - depth + depth * 1.7 * tooth)
    const tx = bend * W * t * t
    left.push([tx - w, -L * t])
    right.push([tx + w, -L * t])
  }
  const p = new Path2D()
  p.moveTo(left[0][0], left[0][1])
  for (let i = 1; i <= N; i++) p.lineTo(left[i][0], left[i][1])
  for (let i = N; i >= 0; i--) p.lineTo(right[i][0], right[i][1])
  p.closePath()
  return p
}

/** 三次贝塞尔上的点、切向、法向 */
export function cubicAt(c, t) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c
  const mt = 1 - t
  const x = mt * mt * mt * x0 + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3
  const y = mt * mt * mt * y0 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3
  let dx = 3 * mt * mt * (x1 - x0) + 6 * mt * t * (x2 - x1) + 3 * t * t * (x3 - x2)
  let dy = 3 * mt * mt * (y1 - y0) + 6 * mt * t * (y2 - y1) + 3 * t * t * (y3 - y2)
  const len = Math.hypot(dx, dy) || 1
  dx /= len
  dy /= len
  return { x, y, tx: dx, ty: dy, nx: -dy, ny: dx, ang: Math.atan2(dy, dx) }
}

/** 沿三次贝塞尔、按宽度函数生成的一条「带」（枝干、飘带、鱼身、叶梗） */
export function ribbonPath(pts, widthFn, steps = 26) {
  const wf = typeof widthFn === 'function' ? widthFn : () => widthFn
  const left = []
  const right = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const q = cubicAt(pts, t)
    const hw = Math.max(0, wf(t)) * 0.5
    left.push([q.x + q.nx * hw, q.y + q.ny * hw])
    right.push([q.x - q.nx * hw, q.y - q.ny * hw])
  }
  const p = new Path2D()
  p.moveTo(left[0][0], left[0][1])
  for (let i = 1; i <= steps; i++) p.lineTo(left[i][0], left[i][1])
  for (let i = steps; i >= 0; i--) p.lineTo(right[i][0], right[i][1])
  p.closePath()
  return p
}

/** 贝塞尔中心线本身（细线、高光用） */
export function cubicLinePath(pts) {
  const p = new Path2D()
  p.moveTo(pts[0], pts[1])
  p.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7])
  return p
}

/** 螺旋（云纹卷头） */
export function spiralPath(cx, cy, r0, r1, turns = 2, startAng = 0, dir = 1, steps = 56) {
  const p = new Path2D()
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const r = r0 + (r1 - r0) * t
    const a = startAng + dir * t * turns * TAU
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (i === 0) p.moveTo(x, y)
    else p.lineTo(x, y)
  }
  return p
}

/** 圆弧段 */
export function arcPath(cx, cy, r, a0, a1) {
  const p = new Path2D()
  p.arc(cx, cy, r, a0, a1)
  return p
}

/* ============ 画笔：同时画色格图与明暗图 ============ */

function shadeStyle(sh, spec) {
  if (typeof spec === 'number') return gray(spec)
  if (spec && spec.radial) {
    const [x0, y0, r0, x1, y1, r1] = spec.radial
    const g = sh.createRadialGradient(x0, y0, Math.max(0, r0), x1, y1, Math.max(r0 + 0.01, r1))
    for (const [t, v, a] of spec.stops) g.addColorStop(Math.max(0, Math.min(1, t)), a === undefined ? gray(v) : grayA(v, a))
    return g
  }
  if (spec && spec.linear) {
    const [x0, y0, x1, y1] = spec.linear
    const g = sh.createLinearGradient(x0, y0, x1, y1)
    for (const [t, v, a] of spec.stops) g.addColorStop(Math.max(0, Math.min(1, t)), a === undefined ? gray(v) : grayA(v, a))
    return g
  }
  return gray(0)
}

function createBrush(id, sh, keyCss) {
  const setStroke = (ctx, color, w, a) => {
    ctx.strokeStyle = color
    ctx.lineWidth = w
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (a !== undefined && a !== 1) ctx.globalAlpha = a
  }
  return {
    id,
    sh,
    /** 填色：role 上色格；shade（数或渐变对象）上明暗 */
    fill(path, role, shade) {
      if (role !== null && role !== undefined) {
        id.fillStyle = keyCss[role]
        id.fill(path)
      }
      if (shade !== undefined && shade !== null) {
        sh.fillStyle = shadeStyle(sh, shade)
        sh.fill(path)
      }
    },
    fillId(path, role) {
      id.fillStyle = keyCss[role]
      id.fill(path)
    },
    fillSh(path, shade) {
      sh.fillStyle = shadeStyle(sh, shade)
      sh.fill(path)
    },
    /** 只在明暗图上叠一层半透明明暗（高光/阴影） */
    tint(path, v, a = 0.5, blur = 0) {
      sh.save()
      if (blur) sh.filter = `blur(${blur}px)`
      sh.globalAlpha = a
      sh.fillStyle = gray(v)
      sh.fill(path)
      sh.restore()
    },
    /** 描边（明暗图）：勾线、叶脉、羽纹 */
    stroke(path, v, w = 0.4, a = 1) {
      sh.save()
      setStroke(sh, gray(v), w, a)
      sh.stroke(path)
      sh.restore()
    },
    /** 描边（色格图）：彩色细线（花蕊、彩带、触角） */
    strokeId(path, role, w = 0.5, a = 1) {
      id.save()
      setStroke(id, keyCss[role], w, a)
      id.stroke(path)
      id.restore()
    },
    /** 裁剪后作画：target 'id' | 'sh' | 'both' */
    clip(target, path, fn) {
      const run = (ctx) => {
        ctx.save()
        ctx.clip(path)
        fn(ctx)
        ctx.restore()
      }
      if (target === 'id') run(id)
      else if (target === 'sh') run(sh)
      else {
        run(id)
        run(sh)
      }
    },
  }
}

/* ============ 栅格化 ============ */

/**
 * 以矢量画稿生成色格图 + 明暗图（各 cols × rows 像素）。
 * @param {(B: object, W: number, H: number) => void} painter
 */
export function rasterizeArt(painter, { cols, rows, keys, unit = 100 }) {
  const W = Math.max(1, Math.round(cols))
  const H = Math.max(1, Math.round(rows))
  const keyCss = keyCssOf(keys)

  const cvId = document.createElement('canvas')
  cvId.width = W
  cvId.height = H
  const id = cvId.getContext('2d', { willReadFrequently: true })

  const cvSh = document.createElement('canvas')
  cvSh.width = W
  cvSh.height = H
  const sh = cvSh.getContext('2d', { willReadFrequently: true })

  const sc = W / unit
  for (const ctx of [id, sh]) {
    ctx.setTransform(sc, 0, 0, sc, 0, 0)
    ctx.imageSmoothingEnabled = true
  }
  const artH = unit * (rows / cols)
  id.fillStyle = keyCss[0]
  id.fillRect(0, 0, unit, artH)
  sh.fillStyle = gray(0)
  sh.fillRect(0, 0, unit, artH)

  const B = createBrush(id, sh, keyCss)
  painter(B, unit, artH)

  const pxId = id.getImageData(0, 0, W, H).data
  const pxSh = sh.getImageData(0, 0, W, H).data
  const ids = new Uint8Array(W * H)
  const shade = new Float32Array(W * H)
  const nKeys = keys.length
  const k0 = keys.map((k) => k[0])
  const k1 = keys.map((k) => k[1])
  const k2 = keys.map((k) => k[2])

  for (let i = 0, o = 0; i < W * H; i++, o += 4) {
    const r = pxId[o]
    const g = pxId[o + 1]
    const b = pxId[o + 2]
    let best = 0
    let bestD = Infinity
    for (let k = 0; k < nKeys; k++) {
      const dr = r - k0[k]
      const dg = g - k1[k]
      const db = b - k2[k]
      const d = dr * dr + dg * dg + db * db
      if (d < bestD) {
        bestD = d
        best = k
      }
    }
    ids[i] = best
    shade[i] = (pxSh[o] / 255) * 2 - 1
  }
  return { ids, shade, cols: W, rows: H }
}

/* ============ 构图变换：把单幅画稿按构图抽成最终栅格 ============ */

// 把「区域归一坐标」(q_u, q_v) ∈ [0,1]² 映到画稿坐标（ax ∈ ±0.5，ay ∈ ±K/2）。
// 区域在 u、v 两向尺寸相同（如 0.5 × 0.5）时，纵横比例不失真。
function regionToArt(qu, qv, K, fill = 0.94) {
  return [(qu - 0.5) * 0.98 * fill, (qv - 0.5) * K * 0.98 * fill]
}

function layerAt(layer, ax, ay, K) {
  let lx = Math.floor((ax + 0.5) * layer.cols)
  let ly = Math.floor((ay / K + 0.5) * layer.rows)
  if (lx < 0) lx = 0
  else if (lx >= layer.cols) lx = layer.cols - 1
  if (ly < 0) ly = 0
  else if (ly >= layer.rows) ly = layer.rows - 1
  return ly * layer.cols + lx
}

/**
 * 把单幅画稿按构图抽样成 cols × rows 的色格与明暗栅格。
 * @param {{ids:Uint8Array, shade:Float32Array, cols:number, rows:number}} layer 单幅高分辨率画稿
 */
export function sampleComposition(layer, composition, cols, rows) {
  const K = rows / cols
  const ids = new Uint8Array(cols * rows)
  const shade = new Float32Array(cols * rows)
  const put = (out, p, ax, ay) => {
    const idx = layerAt(layer, ax, ay, K)
    out.ids[p] = layer.ids[idx]
    out.shade[p] = layer.shade[idx]
  }
  const out = { ids, shade, cols, rows }

  if (composition === 'mirror') {
    // 左右各一幅、镜像相向：取 0.5 × 0.5 的方形区域（纵横不失真），几乎收进整幅画稿
    for (let r = 0; r < rows; r++) {
      const v = (r + 0.5) / rows
      const qv = (v - 0.25) / 0.5
      if (qv <= 0 || qv >= 1) continue
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols
        const qu = u < 0.5 ? u * 2 : 2 - u * 2
        const [ax, ay] = regionToArt(qu, qv, K, 0.97)
        put(out, r * cols + c, ax, ay)
      }
    }
    return out
  }

  if (composition === 'cluster') {
    for (let r = 0; r < rows; r++) {
      const v = (r + 0.5) / rows
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols
        const p = r * cols + c
        // 角隅两枚小纹在前；其空地为透，露出主纹
        if (u > 0.02 && u < 0.32 && v > 0.04 && v < 0.34) {
          const [ax, ay] = regionToArt((u - 0.02) / 0.3, (v - 0.04) / 0.3, K, 0.94)
          const idx = layerAt(layer, ax, ay, K)
          if (layer.ids[idx] !== 0 || Math.abs(layer.shade[idx]) > 0.02) {
            ids[p] = layer.ids[idx]
            shade[p] = layer.shade[idx]
            continue
          }
        }
        // 右下角小纹：左右镜像（不颠倒，鸟兽仍直立）
        if (u > 0.68 && u < 0.98 && v > 0.66 && v < 0.96) {
          const [ax, ay] = regionToArt((0.98 - u) / 0.3, (v - 0.66) / 0.3, K, 0.94)
          const idx = layerAt(layer, ax, ay, K)
          if (layer.ids[idx] !== 0 || Math.abs(layer.shade[idx]) > 0.02) {
            ids[p] = layer.ids[idx]
            shade[p] = layer.shade[idx]
            continue
          }
        }
        // 主纹：u ∈ [0.11, 0.89]，v ∈ [0.08, 0.86]
        if (u > 0.11 && u < 0.89 && v > 0.08 && v < 0.86) {
          const [ax, ay] = regionToArt((u - 0.11) / 0.78, (v - 0.08) / 0.78, K, 0.94)
          put(out, p, ax, ay)
        }
      }
    }
    return out
  }

  // 独幅
  for (let r = 0; r < rows; r++) {
    const v = (r + 0.5) / rows
    const ay = (v - 0.5) * K * 0.95
    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols
      const ax = (u - 0.5) * 0.98
      put(out, r * cols + c, ax, ay)
    }
  }
  return out
}
