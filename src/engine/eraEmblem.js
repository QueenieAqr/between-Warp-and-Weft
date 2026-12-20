// 历史环形时间轴的「时代团花」：以五期时代色 + 程序纹样织出的小圆章（原创数字纹样示意，不摹文物）。

import { makeKeys, rasterizeArt, bladePath, place, circlePath, ellipsePath, spiralPath } from './patternArt.js'
import { hexToRgb, renderSilkCanvas } from './silkTexture.js'

const KEYS = makeKeys(4)
const cache = new Map()

function rg(x, y, r, stops) {
  return { radial: [x, y, 0, x, y, Math.max(0.01, r)], stops }
}

const PAINTERS = {
  // 唐：菱格几何纹
  lozenge(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 80, [[0, 0.3], [1, -0.22]]))
    B.fill(circlePath(50, 50, 47), 1, 0)
    B.fill(circlePath(50, 50, 46), 0, rg(50 - 10, 50 - 12, 60, [[0, 0.1], [1, -0.5]]))
    B.stroke(circlePath(50, 50, 40), 3, 0.7, 0.7)
    B.stroke(circlePath(50, 50, 37), 1, 0.5, 0.6)
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const x = 50 + c * 13 + (r % 2 ? 6.5 : 0)
        const y = 50 + r * 11.2
        if (Math.hypot(x - 50, y - 50) > 27) continue
        const d = new Path2D()
        d.moveTo(0, -5.4)
        d.lineTo(4.6, 0)
        d.lineTo(0, 5.4)
        d.lineTo(-4.6, 0)
        d.closePath()
        B.fill(place(d, x, y, 0), (r + c) & 1 ? 1 : 3, rg(x - 1, y - 1, 6, [[0, 0.36], [1, -0.26]]))
      }
    }
    B.fill(circlePath(50, 50, 4.2), 3, rg(49, 49, 6, [[0, 0.5], [1, -0.1]]))
  },
  // 宋：折枝团花
  floral(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 80, [[0, 0.26], [1, -0.24]]))
    B.fill(circlePath(50, 50, 46), 0, rg(50 - 10, 50 - 12, 60, [[0, 0.08], [1, -0.5]]))
    B.stroke(circlePath(50, 50, 40), 3, 0.6, 0.6)
    // 八瓣团花
    for (let i = 0; i < 8; i++) {
      const p = place(bladePath(34, 9.5, { bulge: 0.68, tipW: 5.6 }), 50, 52, i * 45)
      B.fill(p, i % 2 ? 2 : 1, rg(50, 52, 36, [[0, -0.36], [0.5, 0.02], [1, 0.38]]))
      B.stroke(p, -0.5, 0.5, 0.65)
    }
    for (let i = 0; i < 8; i++) {
      const p = place(bladePath(17, 5.2, { bulge: 0.66 }), 50, 52, i * 45 + 22.5)
      B.fill(p, 2, rg(50, 52, 18, [[0, -0.2], [1, 0.36]]))
    }
    B.fill(circlePath(50, 52, 5.6), 3, rg(48.6, 50.6, 8, [[0, 0.56], [1, -0.24]]))
  },
  // 元：简练金云
  cloud(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 80, [[0, 0.3], [1, -0.26]]))
    B.fill(circlePath(50, 50, 46), 0, rg(50 - 10, 50 - 12, 60, [[0, 0.12], [1, -0.5]]))
    B.stroke(circlePath(50, 50, 40), 3, 0.7, 0.7)
    const lobes = [
      [50, 38, 15, 1],
      [32, 50, 11.5, 1],
      [68, 50, 11.5, 1],
      [21, 58, 7.6, 1],
      [79, 58, 7.6, 1],
      [50, 58, 10.5, 1],
    ]
    for (const [x, y, r] of lobes) {
      B.fill(circlePath(x, y, r), 1, rg(x - r * 0.3, y - r * 0.35, r * 1.5, [[0, 0.56], [0.5, 0.14], [1, -0.42]]))
      B.stroke(circlePath(x, y, r), -0.5, 0.55, 0.7)
    }
    const sp = spiralPath(50, 40, 8, 1.6, 1.5, Math.PI * 0.7, 1, 48)
    B.strokeId(sp, 3, 2.2)
    B.stroke(spiralPath(32, 51, 5.6, 1.2, 1.3, Math.PI * 0.6, 1, 40), 3, 1.8)
    B.stroke(spiralPath(68, 51, 5.6, 1.2, 1.3, Math.PI * 0.4, -1, 40), 3, 1.8)
  },
  // 明：凤尾
  feather(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 80, [[0, 0.26], [1, -0.24]]))
    B.fill(circlePath(50, 50, 46), 0, rg(50 - 10, 50 - 12, 60, [[0, 0.08], [1, -0.52]]))
    B.stroke(circlePath(50, 50, 40), 3, 0.7, 0.7)
    for (let i = 0; i < 16; i++) {
      const a = i * 22.5
      const long = i % 2 === 0
      const L = long ? 36 : 22
      const p = place(bladePath(L, long ? 4.4 : 6.6, { bulge: long ? 0.44 : 0.8, tipW: long ? 0 : 4.2 }), 50, 52, a)
      B.fill(p, long ? 1 : 2, rg(50, 52, 38, [[0, -0.34], [0.55, 0.04], [1, 0.38]]))
      B.stroke(p, -0.5, 0.5, 0.62)
    }
    for (let i = 0; i < 8; i++) {
      const p = place(bladePath(13, 3.6, { bulge: 0.6 }), 50, 52, i * 45 + 22)
      B.fill(p, 3, rg(50, 52, 14, [[0, -0.2], [1, 0.34]]))
    }
    B.fill(circlePath(50, 52, 5.2), 3, rg(48.6, 50.6, 7.5, [[0, 0.5], [1, -0.24]]))
  },
  // 清：规整团花
  roundel(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 80, [[0, 0.26], [1, -0.24]]))
    B.fill(circlePath(50, 50, 46), 0, rg(50 - 10, 50 - 12, 60, [[0, 0.08], [1, -0.52]]))
    B.strokeId(circlePath(50, 50, 42), 3, 1.5, 0.95)
    B.stroke(circlePath(50, 50, 36), 2, 1.0, 0.9)
    for (let i = 0; i < 12; i++) {
      const p = place(bladePath(28, 6.8, { bulge: 0.62, tipW: 3.4 }), 50, 52, i * 30)
      B.fill(p, i % 2 ? 2 : 1, rg(50, 52, 30, [[0, -0.34], [0.5, 0.04], [1, 0.38]]))
      B.stroke(p, -0.48, 0.45, 0.6)
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 + 15) * (Math.PI / 180)
      const x = 50 + Math.cos(a) * 39
      const y = 50 + Math.sin(a) * 39
      B.fill(circlePath(x, y, 2.6), 3, rg(x - 0.7, y - 0.7, 3.4, [[0, 0.5], [1, -0.2]]))
    }
    for (let i = 0; i < 6; i++) {
      const p = place(bladePath(13, 4.0, { bulge: 0.62 }), 50, 52, i * 60 + 30)
      B.fill(p, 3, rg(50, 52, 14, [[0, -0.2], [1, 0.34]]))
    }
    B.fill(circlePath(50, 52, 5), 1, rg(48.6, 50.6, 7, [[0, 0.5], [1, -0.2]]))
  },
}

function rect(x, y, w, h) {
  const p = new Path2D()
  p.rect(x, y, w, h)
  return p
}

const PALETTES = {
  lozenge: ['#8a3f2c', '#f0dfbd', '#c9a056', '#2f4a63'],
  floral: ['#2b4f4c', '#efe9db', '#6f9a8c', '#c8a056'],
  cloud: ['#6b5326', '#f6e8c4', '#e3bd6e', '#8a3f2c'],
  feather: ['#7e3042', '#f8e9d8', '#8fb3a4', '#e3bd6e'],
  roundel: ['#28465f', '#f3ebd8', '#c9a056', '#7ea0b8'],
}

export function getEraEmblem(pattern, size = 240) {
  const key = `${pattern}|${size}`
  const cached = cache.get(key)
  if (cached) return cached
  const painter = PAINTERS[pattern] || PAINTERS.roundel
  const cols = 80
  const rows = 80
  const layer = rasterizeArt((B, W, H) => painter(B, W, H), { cols, rows, keys: KEYS })
  const palette = (PALETTES[pattern] || PALETTES.roundel).map(hexToRgb)
  const cv = renderSilkCanvas({
    width: size,
    height: size,
    cols,
    rows,
    idGrid: layer.ids,
    shade: layer.shade,
    palette,
    warp: [244, 236, 216],
    warpMix: 0.8,
    sheen: 0.5,
    seam: 0,
    shadeLift: 1,
    relief: 1.06,
    glow: 0.28,
    sheenBand: 0.28,
    vignette: 0.24,
  })
  cache.set(key, cv)
  return cv
}
