// 入口织物纹样：原创数字纹样，非历史文物复原。
// 取向参考唐代缂丝的「几何形花纹、平涂块面、花地交接处留水路」（见 docs/cultural-facts.md F05/F12）。
// 栅格按「一根经 × 一根纬」的分辨率生成（约 2px 一格），色界因此呈细密的阶梯状锯齿，
// 色块之间留 2 格暗缝，模拟花地之间的「水路」。

export const FABRIC_PALETTE = [
  { name: '地', lit: '#15211F', dim: '#121D1B' },
  { name: '地·暗纹', lit: '#192825', dim: '#131F1D' },
  { name: '黛青', lit: '#2F5A56', dim: '#142422' },
  { name: '石绿', lit: '#7BA898', dim: '#182825' },
  { name: '深石绿', lit: '#507C70', dim: '#162522' },
  { name: '缂金', lit: '#D0A65A', dim: '#23221B' },
  { name: '朱砂', lit: '#C4432D', dim: '#261813' },
  { name: '本白', lit: '#EFE7D5', dim: '#1F2623' },
]

export const ID = {
  GROUND: 0,
  GROUND_ALT: 1,
  DAI: 2,
  CELADON: 3,
  CELADON_DEEP: 4,
  GOLD: 5,
  CINNABAR: 6,
  SILK: 7,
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

/** 每格噪声（0..3），用于个别丝线的深浅差异 */
export function cellNoiseIndex(r, c) {
  let h = (Math.imul(r, 374761393) + Math.imul(c, 668265263)) ^ 0x5bf03635
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h = (h ^ (h >>> 16)) >>> 0
  return h & 3
}

// 水路宽度（占面板宽的比例，约 3px）
const G = 0.0042

/**
 * 生成纹样栅格。坐标为织物面板局部坐标（0..pw, 0..ph）。
 * @returns {Uint8Array} 长度 cols*rows，取值为 ID.*
 */
export function buildMotifGrid(cols, rows, pw, ph) {
  const grid = new Uint8Array(cols * rows)
  const cellW = pw / cols
  const cellH = ph / rows
  const U = pw
  const mcx = 0.56 * pw
  const mcy = 0.44 * ph
  const lozenges = [
    { u: 0.07, v: 0.075, r: 0.06 * U },
    { u: 0.935, v: 0.07, r: 0.06 * U },
  ]

  for (let r = 0; r < rows; r++) {
    const y = (r + 0.5) * cellH
    const v = y / ph
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * cellW
      const u = x / pw
      // 大块暗地，两色相间，像深浅不同的地纬
      let id = (Math.floor(u * 3) + Math.floor(v * 5)) & 1 ? ID.GROUND_ALT : ID.GROUND

      // 团花：八出、阶梯状
      const dx = Math.abs(x - mcx)
      const dy = Math.abs(y - mcy)
      const theta = Math.atan2(dy, dx)
      let rr = dx + dy * 0.94 - 0.4 * Math.min(dx, dy)
      rr = rr / (1 + 0.065 * Math.cos(8 * theta))
      if (rr < 0.445 * U) {
        const k = rr / U
        if (k >= 0.382) id = ID.DAI
        else if (k >= 0.382 - G) id = ID.GROUND
        else if (k >= 0.318 + G) id = ID.CELADON
        else if (k >= 0.318) id = ID.GROUND
        else if (k >= 0.266 + G) id = ID.SILK
        else if (k >= 0.266) id = ID.GROUND
        else if (k >= 0.18 + G) id = ID.GOLD
        else if (k >= 0.18) id = ID.GROUND
        else if (k >= 0.1 + G) id = ID.CINNABAR
        else if (k >= 0.1) id = ID.GROUND
        else id = ID.SILK
      } else {
        // 上缘两枚小团花
        for (const L of lozenges) {
          const lx = Math.abs(u - L.u) * pw
          const ly = Math.abs(v - L.v) * ph
          if (lx > L.r || ly > L.r) continue
          const lt = Math.atan2(ly, lx)
          const lr = (lx + ly * 0.94 - 0.4 * Math.min(lx, ly)) / (1 + 0.08 * Math.cos(4 * lt))
          if (lr < L.r) {
            const kk = lr / L.r
            if (kk > 0.74) id = ID.GOLD
            else if (kk > 0.68) id = ID.GROUND
            else if (kk > 0.26) id = ID.CINNABAR
            else if (kk > 0.2) id = ID.GROUND
            else id = ID.SILK
            break
          }
        }
      }

      // 下缘叠浪（结式层次）
      if (id === ID.GROUND || id === ID.GROUND_ALT) {
        const base =
          0.842 +
          0.02 * Math.sin(u * Math.PI * 2 * 1.2 + 0.5) +
          0.009 * Math.sin(u * Math.PI * 2 * 2.7 + 1.1)
        const k = (v - base) / 0.034
        if (k >= 0) {
          const bi = Math.floor(k)
          const f = k - bi
          if (f > 0.1) {
            if (bi === 0) id = ID.GOLD
            else if (bi === 1) id = ID.CELADON
            else if (bi === 2) id = ID.CELADON_DEEP
            else if (bi === 3) id = ID.DAI
          }
        }
      }

      grid[r * cols + c] = id
    }
  }

  // 洒线：零星的碎点，像换梭时多绕的半针
  const rng = mulberry32(20261219)
  let placed = 0
  let guard = 0
  while (placed < 26 && guard++ < 900) {
    const su = 0.04 + rng() * 0.92
    const sv = 0.035 + rng() * 0.74
    const cc = Math.floor(su * cols)
    const cr = Math.floor(sv * rows)
    if (cc < 6 || cc > cols - 7 || cr < 6 || cr > rows - 7) continue
    let clear = true
    for (let dr = -5; dr <= 5 && clear; dr++) {
      for (let dc = -5; dc <= 5; dc++) {
        if (grid[(cr + dr) * cols + (cc + dc)] > ID.GROUND_ALT) {
          clear = false
          break
        }
      }
    }
    if (!clear) continue
    const col = placed % 4 === 0 ? ID.CINNABAR : placed % 2 === 0 ? ID.SILK : ID.GOLD
    grid[cr * cols + cc] = col
    grid[cr * cols + cc + 1] = col
    if (rng() > 0.5) {
      grid[(cr + 1) * cols + cc] = col
      grid[(cr + 1) * cols + cc + 1] = col
    }
    placed++
  }

  return grid
}
