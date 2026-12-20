// 缂丝织造纯逻辑：把「每格一种颜色」的纹样栅格，拆成一梭一梭的纬线段。
// 规则：同一行里连续的同色格 = 一梭（一段纬线）；走到色界即回折。
// 教学示意、DIY 织造动画与作品卡导出共用这份分梭结果。

/**
 * @param {Uint8Array|Array} grid 长度 cols*rows，行序自上而下
 * @returns {{r:number,c0:number,c1:number,color:number}[]} 按织造顺序（自下而上、每行自左而右）
 */
export function buildSegments(grid, cols, rows) {
  const segments = []
  for (let r = rows - 1; r >= 0; r--) {
    let c = 0
    while (c < cols) {
      const color = grid[r * cols + c]
      let c1 = c
      while (c1 + 1 < cols && grid[r * cols + c1 + 1] === color) c1++
      segments.push({ r, c0: c, c1, color })
      c = c1 + 1
    }
  }
  return segments
}

export function countSegments(segments) {
  return segments.length
}
