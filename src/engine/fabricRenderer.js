// 入口场景的织物渲染。
// 织物层按「一根经 × 一根纬」（每根丝线约 3 个设备像素）逐像素上色：
// 平纹浮沉的明暗、丝线圆柱高光、色块回折处的暗缝；
// 再叠一层垂坠位移（越往下布纹摇得越明显）与纵向褶光，让整幅布像悬着、垂着。
// 主光缝顺着布褶走，穿过纹样时两侧略微错位，边口有受光的丝头与厚度的暗边。

import { ID, FABRIC_PALETTE, buildMotifGrid } from './fabricMotif.js'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const DPR_CAP = 1.5

// 快速正弦查找表（逐像素循环里用）
const SIN_N = 4096
const SIN_LUT = new Float32Array(SIN_N + 1)
for (let i = 0; i <= SIN_N; i++) SIN_LUT[i] = Math.sin((i / SIN_N) * Math.PI * 2)
const TWO_PI = Math.PI * 2
function fsin(x) {
  const k = ((x / TWO_PI) * SIN_N) & (SIN_N - 1)
  return SIN_LUT[k]
}

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
function mixHex(a, b, t) {
  const A = hexToRgb(a)
  const B = hexToRgb(b)
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(
    lerp(A[2], B[2], t)
  )})`
}
function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r},${g},${b},${alpha})`
}
function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function hash01(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b)
  x ^= x >>> 13
  x = Math.imul(x, 0xc2b2ae35)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}
function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  for (const [p, c] of stops) g.addColorStop(p, c)
  return g
}

// 垂坠：横向位移随高度加深；另有一缕整体的轻摆
const SLIP = 5.6 // 光缝两侧布面的错位（px）
const drapeAmp = (y, ph) => 1.4 + 13 * Math.pow(clamp(y / ph, 0, 1), 1.7)
const drapeSway = (y) => 3.4 * Math.sin(y * 0.0082 + 1.1)
const seamLocalX = (layout) => layout.slitX - layout.x0

const DIM_RGB = FABRIC_PALETTE.map((p) => hexToRgb(p.dim))
const LIT_RGB = FABRIC_PALETTE.map((p) => hexToRgb(p.lit))
const WARP_LIT = [242, 234, 214]
const WARP_DIM = [86, 94, 88]

const SHUTTLE_THREADS = ['#D2A857', '#D2A857', '#C8553D', '#7BA898', '#EFE7D5', '#35506E', '#C99AA6']

export class EntryFabric {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    const mk = () => document.createElement('canvas')
    this.baseCanvas = mk()
    this.litCanvas = mk()
    this.fxCanvas = mk()
    this.edgeCanvas = mk()
    this.slitCanvas = mk()
    this.panelDim = mk()
    this.panelLit = mk()
    this.baseCtx = this.baseCanvas.getContext('2d')
    this.litCtx = this.litCanvas.getContext('2d')
    this.fxCtx = this.fxCanvas.getContext('2d')
    this.edgeCtx = this.edgeCanvas.getContext('2d')
    this.slitCtx = this.slitCanvas.getContext('2d')

    this.W = 0
    this.H = 0
    this.dpr = 1
    this.layout = null
    this.grid = null

    this.reduced = false
    this.leaving = false
    this.raf = 0
    this._t0 = 0
    this._lastTick = 0

    this.sx = 0
    this.sy = 0
    this.angle = 0
    this.trail = []
    this.ptrX = 0
    this.ptrY = 0
    this.lastPointerAt = 0
    this._placed = false

    this._loop = this._loop.bind(this)
  }

  resize(W, H, dpr) {
    const d = Math.min(dpr || 1, DPR_CAP)
    if (this.layout && this.W === W && this.H === H && this.dpr === d) return this.layout
    if (W < 2 || H < 2) return this.layout

    this.W = W
    this.H = H
    this.dpr = d
    const pwPx = Math.round(W * d)
    const phPx = Math.round(H * d)
    const all = [this.canvas, this.baseCanvas, this.litCanvas, this.fxCanvas, this.edgeCanvas, this.slitCanvas]
    for (const c of all) {
      c.width = pwPx
      c.height = phPx
    }
    for (const c of [this.ctx, this.baseCtx, this.litCtx, this.fxCtx, this.edgeCtx, this.slitCtx]) {
      c.setTransform(d, 0, 0, d, 0, 0)
    }

    const narrow = W < 900
    const x0 = narrow ? 0 : Math.round(W * 0.45)
    const pw = W - x0
    const ph = H
    const pitch = 3 / d
    const cols = Math.max(24, Math.round(pw / pitch))
    const rows = Math.max(24, Math.round(ph / pitch))
    const cellW = pw / cols
    const cellH = ph / rows
    const slitX = x0 + 0.56 * pw
    const medCy = 0.44 * H
    this.layout = { narrow, x0, pw, ph, cols, rows, cellW, cellH, slitX, medCy }

    this.grid = buildMotifGrid(cols, rows, pw, ph)
    this._renderFabricPixels()
    this._paintLayer(this.baseCtx, this.panelDim)
    this._paintLayer(this.litCtx, this.panelLit)
    this._paintEdge()
    this._paintSlit()

    if (!this._placed) {
      this.sx = slitX
      this.sy = medCy
      this._placed = true
    } else {
      this.sx = clamp(this.sx, 0, W)
      this.sy = clamp(this.sy, 0, H)
    }
    this.trail = []
    if (this.reduced) this._drawStatic()
    return this.layout
  }

  /** 逐像素织出暗、亮两张织物面板 */
  _renderFabricPixels() {
    const { pw, ph, cols, rows, cellW, cellH } = this.layout
    const d = this.dpr
    const pW = Math.max(1, Math.round(pw * d))
    const pH = Math.max(1, Math.round(ph * d))
    this.panelDim.width = pW
    this.panelDim.height = pH
    this.panelLit.width = pW
    this.panelLit.height = pH
    const pDim = this.panelDim.getContext('2d')
    const pLit = this.panelLit.getContext('2d')
    const dimImg = pDim.createImageData(pW, pH)
    const litImg = pLit.createImageData(pW, pH)
    const dimOut = dimImg.data
    const litOut = litImg.data
    const g = this.grid
    const seam = seamLocalX(this.layout)
    const PI = Math.PI

    // 输出列对应的面板局部 x
    const colX = new Float32Array(pW)
    for (let c = 0; c < pW; c++) colX[c] = (c + 0.5) / d

    // 行参数：正常取样 与 错位取样（缝左侧 y + SLIP）两套
    const mkRows = (yShift) => {
      const rowJ = new Int32Array(pH)
      const rowCyl = new Float32Array(pH)
      const rowMul = new Float32Array(pH)
      for (let r = 0; r < pH; r++) {
        const y0 = (r + 0.5) / d
        const y = clamp(y0 + yShift, 0, ph - 0.01)
        let jy = Math.floor(y / cellH)
        if (jy >= rows) jy = rows - 1
        const fy = y / cellH - jy
        rowJ[r] = jy
        rowCyl[r] = Math.sin(fy * PI)
        // 每根纬丝的光泽差异 + 上亮下暗 + 下摆收暗
        rowMul[r] =
          (0.95 + 0.09 * hash01(jy * 13 + 5)) *
          (1.04 - 0.09 * (y0 / ph)) *
          (1 - 0.11 * smoothstep(0.94, 1, y0 / ph))
      }
      return { rowJ, rowCyl, rowMul }
    }
    const RA = mkRows(0)
    const RB = mkRows(SLIP)

    let o = 0
    for (let r = 0; r < pH; r++) {
      const y = (r + 0.5) / d
      const amp = drapeAmp(y, ph)
      const sway = drapeSway(y)
      const jA = RA.rowJ[r]
      const cylA = RA.rowCyl[r]
      const rmA = RA.rowMul[r]
      const jB = RB.rowJ[r]
      const cylB = RB.rowCyl[r]
      const rmB = RB.rowMul[r]
      const baseA = jA * cols
      const baseB = jB * cols
      const pjA = jA & 1
      const pjB = jB & 1

      for (let c = 0; c < pW; c++) {
        const lx = colX[c]
        // 源坐标：布面横向垂坠位移
        const srcX = lx + amp * fsin(lx * 0.0105 + y * 0.0046 + 0.7) + sway
        let sxc = srcX / cellW
        if (sxc < 0) sxc = 0
        else if (sxc > cols - 0.001) sxc = cols - 0.001
        const ix = sxc | 0
        const fx = sxc - ix
        const crown = fsin(fx * PI)
        const left = srcX < seam

        const j = left ? jB : jA
        const cyl = left ? cylB : cylA
        const rm = left ? rmB : rmA
        const pj = left ? pjB : pjA
        const id = g[(left ? baseB : baseA) + ix]

        // 平纹：经纬轮流浮在表面
        const warpFloat = ((ix & 1) ^ pj) === 0
        let lum
        let wmix
        if (warpFloat) {
          // 经浮：本色丝肋脊露出，竖向高光
          lum = 0.44 + 0.24 * cyl + 0.34 * crown
          wmix = 0.14 + 0.26 * crown
        } else {
          // 纬浮：彩色纬丝鼓起，横向高光
          lum = (0.56 + 0.44 * cyl) * (0.82 + 0.18 * crown)
          wmix = 0.04 + 0.05 * crown
        }
        // 每根经丝的个体光泽 + 纵向褶光（垂坠的明暗起伏）
        const fold = 0.93 + 0.085 * fsin(srcX * 0.0125 + 0.5 + y * 0.0012)
        lum *= rm * fold * (0.94 + 0.075 * hash01(ix * 7 + 3))

        // 色块交界：纬线回折处留下一道暗缝
        if (fx < 0.5 && ix > 0 && g[(left ? baseB : baseA) + ix - 1] !== id) {
          lum *= 0.58 + 0.42 * (fx * 2)
        }

        const dRGB = DIM_RGB[id]
        const dl = lum * 0.94
        const dm = wmix * 0.5
        dimOut[o] = (dRGB[0] + (WARP_DIM[0] - dRGB[0]) * dm) * dl
        dimOut[o + 1] = (dRGB[1] + (WARP_DIM[1] - dRGB[1]) * dm) * dl
        dimOut[o + 2] = (dRGB[2] + (WARP_DIM[2] - dRGB[2]) * dm) * dl
        dimOut[o + 3] = 255

        const lRGB = LIT_RGB[id]
        litOut[o] = (lRGB[0] + (WARP_LIT[0] - lRGB[0]) * wmix) * lum
        litOut[o + 1] = (lRGB[1] + (WARP_LIT[1] - lRGB[1]) * wmix) * lum
        litOut[o + 2] = (lRGB[2] + (WARP_LIT[2] - lRGB[2]) * wmix) * lum
        litOut[o + 3] = 255
        o += 4
      }
    }

    pDim.putImageData(dimImg, 0, 0)
    pLit.putImageData(litImg, 0, 0)
  }

  _paintLayer(ctx, panel) {
    const { x0, pw, ph } = this.layout
    ctx.clearRect(0, 0, this.W, this.H)
    ctx.drawImage(panel, x0, 0, pw, ph)
  }

  _paintEdge() {
    const e = this.edgeCtx
    const { x0, narrow } = this.layout
    const W = this.W
    const H = this.H
    e.clearRect(0, 0, W, H)

    if (narrow) {
      const g = e.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, 'rgba(16,29,27,0.95)')
      g.addColorStop(0.4, 'rgba(16,29,27,0.64)')
      g.addColorStop(0.6, 'rgba(16,29,27,0.08)')
      g.addColorStop(0.82, 'rgba(16,29,27,0.66)')
      g.addColorStop(1, 'rgba(11,21,19,0.95)')
      e.fillStyle = g
      e.fillRect(0, 0, W, H)
      return
    }

    // 织物左缘溶入暗处
    let g = e.createLinearGradient(x0 - 2, 0, x0 + 120, 0)
    g.addColorStop(0, 'rgba(16,29,27,1)')
    g.addColorStop(0.3, 'rgba(16,29,27,0.7)')
    g.addColorStop(1, 'rgba(16,29,27,0)')
    e.fillStyle = g
    e.fillRect(x0 - 2, 0, 124, H)

    // 右缘压暗，给经线索引让出可读性
    g = e.createLinearGradient(W - 132, 0, W, 0)
    g.addColorStop(0, 'rgba(11,21,19,0)')
    g.addColorStop(1, 'rgba(11,21,19,0.8)')
    e.fillStyle = g
    e.fillRect(W - 132, 0, 132, H)

    // 上下暗角
    g = e.createLinearGradient(0, 0, 0, 120)
    g.addColorStop(0, 'rgba(11,21,19,0.62)')
    g.addColorStop(1, 'rgba(11,21,19,0)')
    e.fillStyle = g
    e.fillRect(0, 0, W, 120)
    g = e.createLinearGradient(0, H - 120, 0, H)
    g.addColorStop(0, 'rgba(11,21,19,0)')
    g.addColorStop(1, 'rgba(11,21,19,0.58)')
    e.fillStyle = g
    e.fillRect(0, H - 120, W, 120)
  }

  /** 光缝中心线（视口坐标）：跟着布面垂坠位移走，再带一点细摆 */
  _seamX(y) {
    const { slitX, x0, ph } = this.layout
    const local = slitX - x0
    const disp = drapeAmp(y, ph) * Math.sin(local * 0.0105 + y * 0.0046 + 0.7) + drapeSway(y)
    return slitX - disp + 2.2 * Math.sin(y * 0.021 + 1.0)
  }

  _paintSlit() {
    const s = this.slitCtx
    const { slitX, medCy } = this.layout
    const W = this.W
    const H = this.H
    s.clearRect(0, 0, W, H)

    // 缝口半宽：团花心最宽，向上下收细；沿高度有自然的收放
    const hwAt = (y) => {
      const t = Math.exp(-Math.pow((y - medCy) / (0.27 * H), 2))
      const pinch = 0.74 + 0.26 * Math.sin(y * 0.023 + 1.3) * Math.sin(y * 0.0071 + 0.4)
      return 0.7 + (1 + 7.2 * t) * pinch
    }

    const step = 8
    const pathAt = (offset) => {
      const p = new Path2D()
      let first = true
      for (let y = -12; y <= H + 12; y += step) {
        const yy = clamp(y, 0, H)
        const x = this._seamX(yy) + offset(yy)
        if (first) {
          p.moveTo(x, y)
          first = false
        } else p.lineTo(x, y)
      }
      return p
    }

    s.lineCap = 'round'
    s.lineJoin = 'round'

    // 背后透出的光晕（层层铺开）
    const center = pathAt(() => 0)
    const halo = [
      [200, 0.016],
      [124, 0.028],
      [72, 0.045],
      [40, 0.075],
      [20, 0.115],
    ]
    for (const [w, a] of halo) {
      s.lineWidth = w
      s.strokeStyle = rgba('#FFD89A', a)
      s.stroke(center)
    }

    // 缝口透出的光：按缝口轮廓裁切后铺色，亮芯顺着缝走
    const poly = new Path2D()
    let first = true
    for (let y = -12; y <= H + 12; y += 6) {
      const yy = clamp(y, 0, H)
      const x = this._seamX(yy) - hwAt(yy)
      if (first) {
        poly.moveTo(x, y)
        first = false
      } else poly.lineTo(x, y)
    }
    for (let y = H + 12; y >= -12; y -= 6) {
      const yy = clamp(y, 0, H)
      poly.lineTo(this._seamX(yy) + hwAt(yy), y)
    }
    poly.closePath()

    s.save()
    s.clip(poly)
    const vg = s.createLinearGradient(0, 0, 0, H)
    vg.addColorStop(0, '#D9AE74')
    vg.addColorStop(0.3, '#F5D49E')
    vg.addColorStop(0.46, '#FFF6DE')
    vg.addColorStop(0.62, '#F5D49E')
    vg.addColorStop(1, '#D6AA70')
    s.fillStyle = vg
    s.fillRect(0, 0, W, H)
    // 顺着缝的亮芯（内暖外亮）
    s.lineWidth = 11
    s.strokeStyle = 'rgba(255, 238, 204, 0.4)'
    s.stroke(center)
    s.lineWidth = 5
    s.strokeStyle = 'rgba(255, 248, 230, 0.72)'
    s.stroke(center)
    s.lineWidth = 2.1
    s.strokeStyle = 'rgba(255, 254, 248, 0.95)'
    s.stroke(center)
    s.restore()

    // 布边：一道厚度的暗边，一道受光的亮缘
    s.lineWidth = 2.4
    s.strokeStyle = 'rgba(9, 14, 11, 0.42)'
    s.stroke(pathAt((y) => -(hwAt(y) + 2.2)))
    s.stroke(pathAt((y) => hwAt(y) + 2.2))
    s.lineWidth = 1.5
    s.strokeStyle = 'rgba(255, 236, 198, 0.82)'
    s.stroke(pathAt((y) => -(hwAt(y) + 0.2)))
    s.stroke(pathAt((y) => hwAt(y) + 0.2))

    // 断口处的丝头
    const rng = mulberry32(97)
    for (let y = 2; y < H; y += 2.5) {
      if (rng() < 0.6) {
        const side = rng() < 0.5 ? -1 : 1
        const long = rng() < 0.08
        const len = long ? 11 + rng() * 9 : 2 + rng() * 7
        const x = this._seamX(y) + side * (hwAt(y) + 1.2)
        s.fillStyle = rgba('#FFE2AC', (long ? 0.16 : 0.07) + rng() * 0.3)
        s.fillRect(Math.min(x, x + side * len), y, len, 1)
      } else {
        rng()
        rng()
      }
    }
  }

  pointer(x, y) {
    this.ptrX = x
    this.ptrY = y
    this.lastPointerAt = performance.now()
  }

  setReduced(v) {
    this.reduced = !!v
    if (this.reduced) {
      this._stop()
      if (this.W > 0) this._drawStatic()
    } else {
      this.start()
    }
  }

  setLeaving(v) {
    this.leaving = !!v
  }

  start() {
    if (this.raf || this.reduced || this.W < 2) return
    const now = performance.now()
    if (!this._t0) this._t0 = now
    this._lastTick = now
    this.raf = requestAnimationFrame(this._loop)
  }

  _stop() {
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  destroy() {
    this._stop()
    this.W = 0
    this.layout = null
  }

  _loop(now) {
    if (this.reduced || this.W < 2) {
      this.raf = 0
      return
    }
    const dt = clamp(now - this._lastTick, 1, 40)
    this._lastTick = now
    const t = now - this._t0

    const { slitX, medCy, pw } = this.layout
    let tx
    let ty
    const idle = this.lastPointerAt === 0 || now - this.lastPointerAt > 2400

    if (this.leaving) {
      tx = slitX
      ty = medCy
    } else if (!idle) {
      tx = this.ptrX
      ty = this.ptrY
    } else {
      // 无人拨动时，梭自己在团花上缓慢巡行
      const s = t / 1000
      tx = slitX + Math.cos(s * 0.34) * pw * 0.2 + Math.sin(s * 0.13) * pw * 0.04
      ty = medCy + Math.sin(s * 0.47) * this.H * 0.17 + Math.cos(s * 0.19 + 1) * this.H * 0.045
    }

    const px0 = this.sx
    const py0 = this.sy
    const k = this.leaving ? 0.2 : 0.085
    const ease = 1 - Math.pow(1 - k, dt / 16.67)
    this.sx = lerp(this.sx, tx, ease)
    this.sy = lerp(this.sy, ty, ease)

    const vx = ((this.sx - px0) / dt) * 1000
    const vy = ((this.sy - py0) / dt) * 1000
    if (Math.hypot(vx, vy) > 34) {
      let da = Math.atan2(vy, vx) - this.angle
      while (da > Math.PI) da -= Math.PI * 2
      while (da < -Math.PI) da += Math.PI * 2
      this.angle += da * 0.16
    }

    this.trail.push({ x: this.sx, y: this.sy })
    if (this.trail.length > 22) this.trail.shift()

    this._drawFrame(now, t, dt)
    this.raf = requestAnimationFrame(this._loop)
  }

  _drawFrame(now, t, dt) {
    const { ctx, W, H, layout } = this
    const fx = this.fxCtx
    const { slitX, medCy } = layout
    const intro = clamp(t / 1500, 0, 1)
    const baseA = easeOutCubic(clamp(intro / 0.8, 0, 1))
    const slitA = easeOutCubic(clamp((intro - 0.22) / 0.78, 0, 1))
    // 梭滑到左侧暗场（题名、按钮一带）时淡出，不压在界面文字上
    const inFabric = clamp((this.sx - (layout.x0 - 46)) / 80, 0, 1)
    const shuttleA = easeOutCubic(clamp((intro - 0.45) / 0.55, 0, 1)) * inFabric

    ctx.clearRect(0, 0, W, H)
    ctx.globalAlpha = baseA
    ctx.drawImage(this.baseCanvas, 0, 0, W, H)
    ctx.globalAlpha = 1

    // 透光层：把「亮织物」按梭周围的径向渐变裁出来
    const R = clamp(Math.min(W, H) * 0.2, 124, 196)
    fx.clearRect(0, 0, W, H)
    fx.globalAlpha = 1
    fx.globalCompositeOperation = 'source-over'
    fx.drawImage(this.litCanvas, 0, 0, W, H)
    fx.globalCompositeOperation = 'destination-in'
    fx.fillStyle = radial(fx, this.sx, this.sy, R, [
      [0, 'rgba(0,0,0,1)'],
      [0.46, 'rgba(0,0,0,0.86)'],
      [0.78, 'rgba(0,0,0,0.3)'],
      [1, 'rgba(0,0,0,0)'],
    ])
    fx.fillRect(0, 0, W, H)
    fx.globalCompositeOperation = 'source-over'

    ctx.globalAlpha = baseA
    ctx.drawImage(this.fxCanvas, 0, 0, W, H)
    ctx.globalAlpha = 1

    ctx.drawImage(this.edgeCanvas, 0, 0, W, H)

    // 暖光溢出：梭周围的亮斑 + 缝口两侧的漫光 + 缝心的一团柔光
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = radial(ctx, this.sx, this.sy, R * 0.95, [
      [0, 'rgba(255,214,150,0.09)'],
      [0.5, 'rgba(255,200,130,0.035)'],
      [1, 'rgba(255,200,130,0)'],
    ])
    ctx.fillRect(this.sx - R, this.sy - R, R * 2, R * 2)
    const spill = ctx.createLinearGradient(slitX - 190, 0, slitX + 190, 0)
    spill.addColorStop(0, 'rgba(255,205,135,0)')
    spill.addColorStop(0.5, 'rgba(255,208,140,0.075)')
    spill.addColorStop(1, 'rgba(255,205,135,0)')
    ctx.fillStyle = spill
    ctx.fillRect(slitX - 190, 0, 380, H)
    const bx = this._seamX(medCy)
    const bloomR = clamp(Math.min(W, H) * 0.27, 170, 270)
    ctx.fillStyle = radial(ctx, bx, medCy, bloomR, [
      [0, 'rgba(255,216,154,0.11)'],
      [0.45, 'rgba(255,206,140,0.045)'],
      [1, 'rgba(255,200,130,0)'],
    ])
    ctx.fillRect(bx - bloomR, medCy - bloomR, bloomR * 2, bloomR * 2)
    ctx.globalCompositeOperation = 'source-over'

    // 光缝（极轻的呼吸）
    const breathe = 0.91 + 0.09 * Math.sin(now * 0.0009)
    ctx.globalAlpha = slitA * breathe
    ctx.drawImage(this.slitCanvas, 0, 0, W, H)
    ctx.globalAlpha = 1

    if (shuttleA > 0.01) {
      ctx.globalAlpha = shuttleA
      this._drawTrail(ctx)
      this._drawShuttle(ctx, now)
      ctx.globalAlpha = 1
    }
  }

  _drawStatic() {
    const { ctx, W, H } = this
    ctx.clearRect(0, 0, W, H)
    ctx.drawImage(this.baseCanvas, 0, 0, W, H)
    ctx.globalAlpha = 0.66
    ctx.drawImage(this.litCanvas, 0, 0, W, H)
    ctx.globalAlpha = 1
    ctx.drawImage(this.edgeCanvas, 0, 0, W, H)
    ctx.globalCompositeOperation = 'lighter'
    const { slitX, medCy } = this.layout
    const spill = ctx.createLinearGradient(slitX - 150, 0, slitX + 150, 0)
    spill.addColorStop(0, 'rgba(255,205,135,0)')
    spill.addColorStop(0.5, 'rgba(255,208,140,0.09)')
    spill.addColorStop(1, 'rgba(255,205,135,0)')
    ctx.fillStyle = spill
    ctx.fillRect(slitX - 150, 0, 300, H)
    const bx = this._seamX(medCy)
    ctx.fillStyle = radial(ctx, bx, medCy, 230, [
      [0, 'rgba(255,216,154,0.1)'],
      [1, 'rgba(255,200,130,0)'],
    ])
    ctx.fillRect(bx - 230, medCy - 230, 460, 460)
    ctx.globalCompositeOperation = 'source-over'
    ctx.drawImage(this.slitCanvas, 0, 0, W, H)
  }

  _drawTrail(ctx) {
    const { x0 } = this.layout
    const pts = this.trail
    if (pts.length < 2) return
    ctx.lineCap = 'round'
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]
      const b = pts[i]
      if (a.x < x0 + 14 || b.x < x0 + 14) continue
      const f = i / pts.length
      ctx.strokeStyle = `rgba(232,201,142,${(f * f * 0.34).toFixed(3)})`
      ctx.lineWidth = 1 + f * 0.6
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
  }

  _drawShuttle(ctx, now) {
    const S = clamp(Math.min(this.W, this.H) / 700, 0.96, 1.32)
    const L = 66
    const hw = 7.2
    ctx.save()
    ctx.translate(this.sx, this.sy)
    ctx.rotate(this.angle)
    ctx.scale(S, S)

    // 落影
    ctx.fillStyle = 'rgba(0,0,0,0.34)'
    ctx.beginPath()
    ctx.ellipse(0, 6.5, L * 0.45, 5, 0, 0, Math.PI * 2)
    ctx.fill()

    // 梭身
    const body = new Path2D()
    body.moveTo(-L / 2, 0)
    body.bezierCurveTo(-L / 2 + 12, -hw, L / 2 - 16, -hw, L / 2, 0)
    body.bezierCurveTo(L / 2 - 16, hw, -L / 2 + 12, hw, -L / 2, 0)
    const wood = ctx.createLinearGradient(0, -hw, 0, hw)
    wood.addColorStop(0, '#A06A40')
    wood.addColorStop(0.42, '#6D4428')
    wood.addColorStop(1, '#3D2314')
    ctx.fillStyle = wood
    ctx.fill(body)
    ctx.lineWidth = 0.8
    ctx.strokeStyle = 'rgba(255,224,178,0.36)'
    ctx.stroke(body)

    // 梭膛
    ctx.fillStyle = 'rgba(24,12,7,0.84)'
    ctx.beginPath()
    ctx.roundRect(-L * 0.25, -3.4, L * 0.5, 6.8, 3.4)
    ctx.fill()

    // 纡子（绕线），颜色随时间换梭
    const tc = SHUTTLE_THREADS[Math.floor(now / 2600) % SHUTTLE_THREADS.length]
    const tg = ctx.createLinearGradient(0, -2.6, 0, 2.6)
    tg.addColorStop(0, mixHex(tc, '#FFFFFF', 0.24))
    tg.addColorStop(0.5, tc)
    tg.addColorStop(1, mixHex(tc, '#000000', 0.32))
    ctx.fillStyle = tg
    ctx.beginPath()
    ctx.roundRect(-L * 0.215, -2.6, L * 0.43, 5.2, 2.6)
    ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'
    ctx.lineWidth = 0.7
    for (let x = -L * 0.19; x < L * 0.2; x += 3.6) {
      ctx.beginPath()
      ctx.moveTo(x, -2.4)
      ctx.lineTo(x + 0.8, 2.4)
      ctx.stroke()
    }

    // 梭眼
    for (const dx of [-L * 0.34, L * 0.36]) {
      ctx.fillStyle = '#1B0F09'
      ctx.beginPath()
      ctx.arc(dx, 0, 1.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,226,180,0.6)'
      ctx.beginPath()
      ctx.arc(dx - 0.4, -0.4, 0.5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}
