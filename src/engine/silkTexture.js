// 丝织纹理：把「每格一色」的栅格逐像素画成真正的经纬丝线（工作台三课共用）。
// 每根丝线约 3–6 个设备像素：平纹浮沉、圆柱高光、每根丝线的个体光泽、色块回折暗缝。
// 进阶（可选）：传入逐格明暗图 shade（-1..1），以「浮雕法线」做定向打光——
// 受光面提亮偏暖、背光面压暗偏冷，叠加上整幅的主光衰减、柔光带与暗角，呈现立体布面光感。

const PI = Math.PI
const TAU = Math.PI * 2

function hash01(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b)
  x ^= x >>> 13
  x = Math.imul(x, 0xc2b2ae35)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

// 1024 项微粒噪声表（丝纤维的细碎明暗）
const NOISE_N = 1024
const NOISE = new Float32Array(NOISE_N)
for (let i = 0; i < NOISE_N; i++) NOISE[i] = hash01(i * 2654435761 + 17) * 2 - 1

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v
}

/**
 * 渲染一块丝织纹理。
 * @param {object} o
 * @param {number} o.width   画布像素宽（设备像素）
 * @param {number} o.height  画布像素高
 * @param {number} o.cols    经线（列）数
 * @param {number} o.rows    纬线（行）数
 * @param {Uint8Array} o.idGrid 颜色编号栅格（行序自上而下，每行 cols 个）
 * @param {number} [o.rowOffset] 从 idGrid 的第几行开始取
 * @param {number[][]} o.palette 编号 → [r,g,b]
 * @param {number[]} [o.warp] 本色经丝的颜色
 * @param {number} [o.warpMix] 经浮时掺入本色丝的比例
 * @param {number} [o.sheen]  斜向/纵向光泽强度（正负皆可）
 * @param {number} [o.seam]   色界暗缝强度（0 关）
 * @param {number} [o.rough]  每根丝线的光泽差异
 * @param {Float32Array|Int8Array} [o.shade] 逐格明暗（与 idGrid 同形，-1..1；0 或省略为无立体晕染）
 * @param {number} [o.shadeLift] 明暗基调强度（1 为默认）
 * @param {number} [o.relief] 浮雕打光强度（1 为默认）
 * @param {number[]} [o.light] 主光方向（指向光源；x 向右、y 向下、z 朝外）
 * @param {number} [o.glow]  整幅定向主光衰减（左上受光、右下收暗）
 * @param {number} [o.sheenBand] 左上方柔光带强度
 * @param {number} [o.vignette] 四周暗角
 * @param {number} [o.grain] 丝纤维微粒噪声
 * @param {number} [o.cool]  冷调偏移（背面 0..1）
 * @returns {HTMLCanvasElement}
 */
export function renderSilkCanvas({
  width,
  height,
  cols,
  rows,
  idGrid,
  rowOffset = 0,
  palette,
  warp = [244, 236, 216],
  warpMix = 1,
  sheen = 0.6,
  seam = 0.42,
  rough = 0.075,
  canvas = null,
  shade = null,
  shadeLift = 1,
  relief = 1,
  light = [-0.62, -0.72, 0.5],
  glow = 0.3,
  sheenBand = 0.3,
  vignette = 0.16,
  grain = 0.045,
  cool = 0,
}) {
  const cv = canvas || document.createElement('canvas')
  cv.width = Math.max(1, Math.round(width))
  cv.height = Math.max(1, Math.round(height))
  const W = cv.width
  const H = cv.height
  const ctx = cv.getContext('2d')
  const img = ctx.createImageData(W, H)
  const out = img.data
  const pX = W / cols
  const pY = H / rows
  const invW = 1 / W
  const invH = 1 / H

  // 主光方向（归一化）
  const lLen = Math.hypot(light[0], light[1], light[2]) || 1
  const lx = light[0] / lLen
  const ly = light[1] / lLen
  const hasShade = !!shade
  const shadeRows = hasShade ? Math.floor(shade.length / cols) : 0
  const liftK = 0.84 * shadeLift
  const relK = 1.85 * relief
  const coolR = 1 - 0.08 * cool
  const coolG = 1 - 0.02 * cool
  const coolB = 1 + 0.07 * cool

  // 列参数（经线）与横向光照因子
  const cIdx = new Int32Array(W)
  const cFx = new Float32Array(W)
  const cCrown = new Float32Array(W)
  const cMul = new Float32Array(W)
  const colGlow = new Float32Array(W)
  const colBand = new Float32Array(W)
  const colVig = new Float32Array(W)
  const colNz = new Int32Array(W)
  for (let x = 0; x < W; x++) {
    let c = Math.floor((x + 0.5) / pX)
    if (c >= cols) c = cols - 1
    const fx = (x + 0.5) / pX - c
    cIdx[x] = c
    cFx[x] = fx
    cCrown[x] = Math.sin(fx * PI)
    cMul[x] = 1 + rough * (hash01(c * 7 + 3) - 0.5) * 2
    const nx = x * invW
    colGlow[x] = 1 - glow * 0.5 * (nx - 0.38)
    const bx = (nx - 0.3) / 0.3
    colBand[x] = Math.exp(-bx * bx)
    const dxv = nx - 0.5
    colVig[x] = dxv * dxv
    colNz[x] = (x * 31) & (NOISE_N - 1)
  }

  // 逐行预计算明暗/浮雕（栅格坐标）
  const toneRow = new Float32Array(cols)
  const relRow = new Float32Array(cols)

  for (let y = 0; y < H; y++) {
    let r = Math.floor((y + 0.5) / pY)
    if (r >= rows) r = rows - 1
    const fy = (y + 0.5) / pY - r
    const cyl = Math.sin(fy * PI)
    const gr = rowOffset + r
    const base = gr * cols
    const pj = gr & 1
    const rMul = 1 + rough * (hash01(gr * 13 + 5) - 0.5) * 2
    const ny = y * invH
    const rowGlow = 1 - glow * 0.5 * (ny - 0.32)
    const by = (ny - 0.24) / 0.3
    const rowBand = Math.exp(-by * by)
    const dyv = ny - 0.5
    const rowVig = dyv * dyv
    const nzRow = (y * 97) & (NOISE_N - 1)

    if (hasShade) {
      const sBase = gr * cols
      const hasUp = gr > 0
      const hasDn = gr + 1 < shadeRows
      for (let c = 0; c < cols; c++) {
        const s = shade[sBase + c]
        const sL = c > 0 ? shade[sBase + c - 1] : s
        const sR = c < cols - 1 ? shade[sBase + c + 1] : s
        const sU = hasUp ? shade[sBase - cols + c] : s
        const sD = hasDn ? shade[sBase + cols + c] : s
        toneRow[c] = s
        relRow[c] = (sR - sL) * 0.5 * lx + (sD - sU) * 0.5 * ly
      }
    }

    let o = y * W * 4
    for (let x = 0; x < W; x++) {
      const c = cIdx[x]
      const id = idGrid[base + c]
      const col = palette[id]
      const crown = cCrown[x]
      const warpFloat = ((c & 1) ^ pj) === 0
      let lum
      let wmix
      if (warpFloat) {
        // 经浮：本色丝肋脊露出，竖向高光（与纬浮明度相近，避免棋盘格感）
        lum = 0.58 + 0.17 * cyl + 0.22 * crown
        wmix = (0.03 + 0.085 * crown) * warpMix
      } else {
        // 纬浮：彩色纬丝鼓起，横向高光
        lum = 0.7 + 0.26 * cyl + 0.03 * crown
        wmix = (0.008 + 0.022 * crown) * warpMix
      }
      lum *= rMul * cMul[x]

      // 光泽：斜向亮带 + 上亮下暗
      if (sheen) {
        const nx = x * invW
        lum *= 1 + sheen * (0.075 * Math.sin((nx + ny) * 4.4 + 0.4) + 0.5 * (0.5 - ny) * 0.6)
      }

      // 整幅照明：定向主光 + 左上柔光带 + 四周暗角
      const gx = colGlow[x] * rowGlow
      const band = colBand[x] * rowBand * sheenBand
      const vig = 1 - vignette * (colVig[x] + rowVig) * 1.7
      lum *= gx * (1 + band) * vig

      // 丝纤维微粒
      if (grain) lum *= 1 + grain * NOISE[(colNz[x] + nzRow) & (NOISE_N - 1)]

      // 色块交界：纬线回折处留下一道暗缝
      if (seam > 0 && cFx[x] < 0.5 && (c === 0 || idGrid[base + c - 1] !== id)) {
        lum *= 1 - seam * (1 - cFx[x] * 2)
      }

      let cr = col[0] + (warp[0] - col[0]) * wmix
      let cg = col[1] + (warp[1] - col[1]) * wmix
      let cb = col[2] + (warp[2] - col[2]) * wmix
      let rr = cr * lum
      let gg = cg * lum
      let bb = cb * lum

      // 立体晕染：明暗基调 + 浮雕受光/背光
      if (hasShade) {
        const lift = toneRow[c] * liftK + relRow[c] * relK
        if (lift >= 0) {
          const k = lift > 0.78 ? 0.78 : lift
          const kk = k * 0.7
          rr += (255 - rr) * kk
          gg += (247 - gg) * kk
          bb += (226 - bb) * kk
        } else {
          const k = -lift > 0.9 ? 0.9 : -lift
          rr *= 1 - k * 0.76
          gg = gg * (1 - k * 0.68) + k * 5
          bb = bb * (1 - k * 0.62) + k * 14
        }
      }

      if (cool) {
        rr *= coolR
        gg *= coolG
        bb *= coolB
      }

      out[o] = rr > 255 ? 255 : rr < 0 ? 0 : rr
      out[o + 1] = gg > 255 ? 255 : gg < 0 ? 0 : gg
      out[o + 2] = bb > 255 ? 255 : bb < 0 ? 0 : bb
      out[o + 3] = 255
      o += 4
    }
  }
  ctx.putImageData(img, 0, 0)
  return cv
}

/**
 * 只绷着经线的底子：一排排竖向的素丝（圆柱高光），用来垫在织物还没织到的地方。
 */
export function makeWarpCanvas(width, height, cols, { tone = [239, 233, 219], alpha = 0.4 } = {}) {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(width))
  cv.height = Math.max(1, Math.round(height))
  const ctx = cv.getContext('2d')
  const pX = cv.width / cols
  for (let c = 0; c < cols; c++) {
    const x0 = c * pX
    const a = alpha * (0.8 + 0.4 * hash01(c * 11 + 2))
    const g = ctx.createLinearGradient(x0, 0, x0 + pX, 0)
    g.addColorStop(0, `rgba(${tone[0]},${tone[1]},${tone[2]},${(a * 0.08).toFixed(3)})`)
    g.addColorStop(0.42, `rgba(${tone[0]},${tone[1]},${tone[2]},${a.toFixed(3)})`)
    g.addColorStop(0.56, `rgba(${tone[0]},${tone[1]},${tone[2]},${(a * 0.86).toFixed(3)})`)
    g.addColorStop(1, `rgba(${tone[0]},${tone[1]},${tone[2]},${(a * 0.08).toFixed(3)})`)
    ctx.fillStyle = g
    ctx.fillRect(x0, 0, pX + 0.4, cv.height)
  }
  return cv
}

// 小工具：把一张画布贴到另一张上（尺寸不一致时拉伸到目标）
export function copyCanvas(dest, src) {
  if (!dest || !src) return
  if (dest.width !== src.width) dest.width = src.width
  if (dest.height !== src.height) dest.height = src.height
  const ctx = dest.getContext('2d')
  ctx.clearRect(0, 0, dest.width, dest.height)
  ctx.drawImage(src, 0, 0)
}

export { TAU, clamp }
